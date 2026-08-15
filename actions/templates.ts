"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import {
  saveTemplateSchema,
  type SaveTemplateInput,
} from "@/lib/validations/template";

export type UserTemplate = {
  id: string;
  user_id: string;
  name: string;
  configuration: Record<string, unknown>;
  is_default: boolean;
  created_at: string;
  updated_at: string;
};

export async function listTemplatesAction() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Unauthorized", templates: [] as UserTemplate[] };
  }

  const { data, error } = await supabase
    .from("templates")
    .select("*")
    .eq("user_id", user.id)
    .order("is_default", { ascending: false })
    .order("updated_at", { ascending: false });

  if (error) {
    return { error: error.message, templates: [] as UserTemplate[] };
  }

  return { templates: (data ?? []) as UserTemplate[] };
}

export async function getDefaultTemplateAction() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Unauthorized", template: null };
  }

  const { data, error } = await supabase
    .from("templates")
    .select("*")
    .eq("user_id", user.id)
    .eq("is_default", true)
    .maybeSingle();

  if (error && error.code !== "PGRST116") {
    return { error: error.message, template: null };
  }

  return { template: (data as UserTemplate | null) ?? null };
}

async function clearExistingDefault(userId: string, excludeId?: string) {
  const supabase = await createClient();
  let query = supabase
    .from("templates")
    .update({ is_default: false })
    .eq("user_id", userId)
    .eq("is_default", true);

  if (excludeId) {
    query = query.neq("id", excludeId);
  }

  const { error } = await query;
  return { error };
}

export async function saveTemplateAction(input: SaveTemplateInput) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Unauthorized" };
  }

  const validation = saveTemplateSchema.safeParse(input);
  if (!validation.success) {
    return { error: validation.error.issues[0]?.message ?? "Invalid template data" };
  }

  const payload = validation.data;

  if (payload.is_default) {
    const { error: clearError } = await clearExistingDefault(user.id, payload.id);
    if (clearError) {
      return { error: clearError.message };
    }
  }

  if (payload.id) {
    const { data, error } = await supabase
      .from("templates")
      .update({
        name: payload.name,
        configuration: payload.configuration,
        is_default: payload.is_default,
      })
      .eq("id", payload.id)
      .eq("user_id", user.id)
      .select("*")
      .single();

    if (error) {
      return { error: error.message };
    }

    revalidatePath("/templates");
    revalidatePath("/invoices");

    return { success: true, template: data as UserTemplate };
  }

  const { data, error } = await supabase
    .from("templates")
    .insert({
      user_id: user.id,
      name: payload.name,
      configuration: payload.configuration,
      is_default: payload.is_default,
    })
    .select("*")
    .single();

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/templates");
  revalidatePath("/invoices");

  return { success: true, template: data as UserTemplate };
}

export async function setDefaultTemplateAction(templateId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Unauthorized" };
  }

  const { data: ownedTemplate, error: ownershipError } = await supabase
    .from("templates")
    .select("id")
    .eq("id", templateId)
    .eq("user_id", user.id)
    .single();

  if (ownershipError || !ownedTemplate) {
    return { error: "Template not found" };
  }

  const { error: clearError } = await clearExistingDefault(user.id, templateId);
  if (clearError) {
    return { error: clearError.message };
  }

  const { data, error } = await supabase
    .from("templates")
    .update({ is_default: true })
    .eq("id", templateId)
    .eq("user_id", user.id)
    .select("*")
    .single();

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/templates");
  revalidatePath("/invoices");

  return { success: true, template: data as UserTemplate };
}
