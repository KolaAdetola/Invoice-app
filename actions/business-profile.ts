"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import {
  businessProfileSchema,
  type BusinessProfileInput,
} from "@/lib/validations/business-profile";

const MAX_LOGO_FILE_SIZE = 2 * 1024 * 1024;
const ALLOWED_LOGO_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
]);

function validateLogoFile(file: File) {
  if (!file) {
    return { error: "Please choose a logo image." };
  }

  if (!ALLOWED_LOGO_TYPES.has(file.type)) {
    return {
      error: "Only PNG, JPG, and WEBP logo files are supported.",
    };
  }

  if (file.size > MAX_LOGO_FILE_SIZE) {
    return {
      error: "Logo file size must be 2MB or less.",
    };
  }

  return { error: null };
}

export async function getBusinessProfileAction() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Unauthorized" };
  }

  const { data, error } = await supabase
    .from("business_profiles")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle();

  if (error && error.code !== "PGRST116") {
    return { error: error.message };
  }

  return { profile: data ?? null };
}

export async function uploadBusinessLogoAction(file: File) {
  const validation = validateLogoFile(file);
  if (validation.error) {
    return { error: validation.error };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Unauthorized" };
  }

  const bucketName = "business-logos";
  const extension = file.name.includes(".")
    ? file.name.split(".").pop()?.toLowerCase() || "png"
    : "png";
  const filePath = `${user.id}/logo-${Date.now()}.${extension}`;

  const { error: uploadError } = await supabase.storage
    .from(bucketName)
    .upload(filePath, file, {
      upsert: true,
      contentType: file.type,
    });

  if (uploadError) {
    const message = uploadError.message.toLowerCase();
    if (message.includes("bucket") && message.includes("not found")) {
      return {
        error:
          "Storage bucket 'business-logos' was not found. Create it in Supabase Storage and make it public before uploading a logo.",
      };
    }

    return { error: uploadError.message };
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from(bucketName).getPublicUrl(filePath);

  return { url: publicUrl };
}

export async function removeBusinessLogoAction() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Unauthorized" };
  }

  const { data: profile, error: profileError } = await supabase
    .from("business_profiles")
    .select("logo_url")
    .eq("user_id", user.id)
    .maybeSingle();

  if (profileError) {
    return { error: profileError.message };
  }

  if (!profile?.logo_url) {
    return { success: true };
  }

  const { error: updateError } = await supabase
    .from("business_profiles")
    .update({ logo_url: null, updated_at: new Date().toISOString() })
    .eq("user_id", user.id);

  if (updateError) {
    return { error: updateError.message };
  }

  revalidatePath("/business-profile");
  revalidatePath("/invoices");

  return { success: true };
}

export async function saveBusinessProfileAction(input: BusinessProfileInput) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Unauthorized" };
  }

  const validation = businessProfileSchema.safeParse(input);
  if (!validation.success) {
    return { error: "Invalid business profile data" };
  }

  const payload = {
    user_id: user.id,
    business_name: validation.data.business_name,
    email: validation.data.email || null,
    phone: validation.data.phone || null,
    address: validation.data.address || null,
    website: validation.data.website || null,
    tax_number: validation.data.tax_number || null,
    payment_details: validation.data.payment_details || null,
    logo_url: validation.data.logo_url || null,
  };

  const { data, error } = await supabase
    .from("business_profiles")
    .upsert(payload, { onConflict: "user_id" })
    .select()
    .single();

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/business-profile");
  revalidatePath("/invoices");

  return { success: true, profile: data };
}
