"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function getOnboardingStatusAction() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Unauthorized", completed: false, profile: null };
  }

  const { data, error } = await supabase
    .from("business_profiles")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle();

  if (error && error.code !== "PGRST116") {
    return { error: error.message, completed: false, profile: null };
  }

  const completed = Boolean(data?.onboarding_completed);

  return {
    completed,
    profile: data ?? null,
  };
}

export async function completeOnboardingAction() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Unauthorized" };
  }

  const { data: profile, error: profileError } = await supabase
    .from("business_profiles")
    .select("business_name")
    .eq("user_id", user.id)
    .maybeSingle();

  if (profileError && profileError.code !== "PGRST116") {
    return { error: profileError.message };
  }

  if (!profile?.business_name?.trim()) {
    return { error: "Please complete your business details before finishing onboarding." };
  }

  const { error } = await supabase
    .from("business_profiles")
    .update({
      onboarding_completed: true,
      onboarding_completed_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("user_id", user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/onboarding");
  revalidatePath("/dashboard");
  revalidatePath("/business-profile");

  return { success: true };
}
