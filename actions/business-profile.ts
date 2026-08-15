"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import {
  businessProfileSchema,
  type BusinessProfileInput,
} from "@/lib/validations/business-profile";

const MAX_FILE_SIZE = 2 * 1024 * 1024;
const ALLOWED_FILE_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
]);

const LOGO_BUCKET = "business-logos";
const SIGNATURE_BUCKET = "business-signatures";

function validateImageFile(file: File, assetName: "logo" | "signature") {
  if (!file) {
    return { error: `Please choose a ${assetName} image.` };
  }

  if (!ALLOWED_FILE_TYPES.has(file.type)) {
    return {
      error: `Only PNG, JPG, and WEBP ${assetName} files are supported.`,
    };
  }

  if (file.size > MAX_FILE_SIZE) {
    return {
      error: `${assetName.charAt(0).toUpperCase() + assetName.slice(1)} file size must be 2MB or less.`,
    };
  }

  return { error: null };
}

function getAssetPath(value: string | null | undefined, bucketName: string) {
  if (!value) return null;

  const marker = `/storage/v1/object/public/${bucketName}/`;
  const markerIndex = value.indexOf(marker);
  return markerIndex >= 0 ? value.slice(markerIndex + marker.length) : value;
}

async function getSignedAssetUrl(
  supabase: Awaited<ReturnType<typeof createClient>>,
  bucketName: string,
  value: string | null | undefined,
) {
  const path = getAssetPath(value, bucketName);
  if (!path) return null;

  const { data, error } = await supabase.storage
    .from(bucketName)
    .createSignedUrl(path, 60 * 60);

  return error ? null : data.signedUrl;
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

  if (!data) return { profile: null };

  const [logo_signed_url, signature_signed_url] = await Promise.all([
    getSignedAssetUrl(supabase, LOGO_BUCKET, data.logo_url),
    getSignedAssetUrl(supabase, SIGNATURE_BUCKET, data.signature_url),
  ]);

  return { profile: { ...data, logo_signed_url, signature_signed_url } };
}

export async function uploadBusinessLogoAction(file: File) {
  const validation = validateImageFile(file, "logo");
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

  const extension = file.name.includes(".")
    ? file.name.split(".").pop()?.toLowerCase() || "png"
    : "png";
  const filePath = `${user.id}/logo-${Date.now()}.${extension}`;

  const { error: uploadError } = await supabase.storage
    .from(LOGO_BUCKET)
    .upload(filePath, file, {
      upsert: true,
      contentType: file.type,
    });

  if (uploadError) {
    const message = uploadError.message.toLowerCase();
    if (message.includes("bucket") && message.includes("not found")) {
      return {
        error:
          `Storage bucket '${LOGO_BUCKET}' was not found. Create it in Supabase Storage before uploading a logo.`,
      };
    }

    return { error: uploadError.message };
  }

  const signedUrl = await getSignedAssetUrl(supabase, LOGO_BUCKET, filePath);
  return { url: filePath, signedUrl };
}

export async function uploadBusinessSignatureAction(file: File) {
  const validation = validateImageFile(file, "signature");
  if (validation.error) {
    return { error: validation.error };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Unauthorized" };

  const { data: currentProfile, error: currentProfileError } = await supabase
    .from("business_profiles")
    .select("signature_url")
    .eq("user_id", user.id)
    .maybeSingle();

  if (currentProfileError) return { error: currentProfileError.message };

  const extension = file.name.includes(".")
    ? file.name.split(".").pop()?.toLowerCase() || "png"
    : "png";
  const filePath = `${user.id}/signature-${Date.now()}.${extension}`;

  const { error: uploadError } = await supabase.storage
    .from(SIGNATURE_BUCKET)
    .upload(filePath, file, {
      upsert: true,
      contentType: file.type,
    });

  if (uploadError) {
    const message = uploadError.message.toLowerCase();
    if (message.includes("bucket") && message.includes("not found")) {
      return {
        error:
          `Storage bucket '${SIGNATURE_BUCKET}' was not found. Create it in Supabase Storage before uploading a signature.`,
      };
    }

    return { error: uploadError.message };
  }

  const { error: updateError } = await supabase
    .from("business_profiles")
    .update({ signature_url: filePath })
    .eq("user_id", user.id);

  if (updateError) {
    await supabase.storage.from(SIGNATURE_BUCKET).remove([filePath]);
    return { error: updateError.message };
  }

  const previousPath = getAssetPath(currentProfile?.signature_url, SIGNATURE_BUCKET);
  if (previousPath && previousPath !== filePath) {
    await supabase.storage.from(SIGNATURE_BUCKET).remove([previousPath]);
  }

  const signedUrl = await getSignedAssetUrl(supabase, SIGNATURE_BUCKET, filePath);
  revalidatePath("/business-profile");
  revalidatePath("/templates");
  revalidatePath("/invoices");
  revalidatePath("/onboarding");

  return { url: filePath, signedUrl };
}

export async function removeBusinessSignatureAction() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Unauthorized" };

  const { data: profile, error: profileError } = await supabase
    .from("business_profiles")
    .select("signature_url")
    .eq("user_id", user.id)
    .maybeSingle();

  if (profileError) return { error: profileError.message };
  const path = getAssetPath(profile?.signature_url, SIGNATURE_BUCKET);

  const { error: updateError } = await supabase
    .from("business_profiles")
    .update({ signature_url: null })
    .eq("user_id", user.id);

  if (updateError) return { error: updateError.message };

  if (path) {
    const { error: removeError } = await supabase.storage
      .from(SIGNATURE_BUCKET)
      .remove([path]);
    if (removeError) {
      return {
        success: true,
        warning: `Signature removed from the profile, but storage cleanup failed: ${removeError.message}`,
      };
    }
  }

  revalidatePath("/business-profile");
  revalidatePath("/templates");
  revalidatePath("/invoices");
  revalidatePath("/onboarding");
  return { success: true };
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

  const path = getAssetPath(profile.logo_url, LOGO_BUCKET);

  const { error: updateError } = await supabase
    .from("business_profiles")
    .update({ logo_url: null, updated_at: new Date().toISOString() })
    .eq("user_id", user.id);

  if (updateError) {
    return { error: updateError.message };
  }

  if (path) {
    await supabase.storage.from(LOGO_BUCKET).remove([path]);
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
    return {
      error:
        validation.error.issues[0]?.message ?? "Invalid business profile data",
    };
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
    signature_url: validation.data.signature_url || null,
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
  revalidatePath("/templates");
  revalidatePath("/invoices");
  revalidatePath("/onboarding");

  return { success: true, profile: data };
}