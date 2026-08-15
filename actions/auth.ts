"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

async function getPostAuthRedirectPath(userId: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("business_profiles")
    .select("onboarding_completed")
    .eq("user_id", userId)
    .maybeSingle();

  if (error && error.code !== "PGRST116") {
    return "/dashboard";
  }

  return data?.onboarding_completed ? "/dashboard" : "/onboarding";
}

export async function login(email: string, password: string) {
  console.log("🚀 [SERVER ACTION] Attempting login for:", email);

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    console.log("❌ [SERVER ACTION] Login failed:", error.message);
    return { error: error.message };
  }

  console.log("✅ [SERVER ACTION] Login successful for:", data.user?.email);

  const redirectTo = data.user?.id
    ? await getPostAuthRedirectPath(data.user.id)
    : "/dashboard";

  revalidatePath("/", "layout");
  return { success: true, redirectTo };
}

export async function signup(fullName: string, email: string, password: string) {
  const supabase = await createClient();

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
      },
    },
  });

  if (error) {
    return { error: error.message };
  }

  // If email confirmation is required, no active session exists yet.
  if (!data.session || !data.user) {
    return {
      success: true,
      needsEmailVerification: true,
      message: "Account created. Please verify your email, then sign in.",
      redirectTo: "/login",
    };
  }

  revalidatePath("/", "layout");

  return {
    success: true,
    redirectTo: "/onboarding",
  };
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/login");
}