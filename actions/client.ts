"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { clientSchema, type ClientInput } from "@/lib/validations/invoice";
import { Client } from "@/types/database";

export async function getClients(): Promise<Client[]> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // 🔴 CRITICAL: Never return data if there is no authenticated session
  if (!user) return [];

  const { data, error } = await supabase
    .from("clients")
    .select("*")
    .eq("user_id", user.id) // 👈 CRITICAL: Restrict query to the logged-in user
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching clients:", error.message);
    return [];
  }

  return data as Client[];
}

export async function createClientAction(input: ClientInput) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Unauthorized" };
  }

  const validation = clientSchema.safeParse(input);
  if (!validation.success) {
    return { error: "Invalid client data" };
  }

  const { data, error } = await supabase
    .from("clients")
    .insert({
      user_id: user.id,
      name: validation.data.name,
      email: validation.data.email,
      address: validation.data.address || null,
    })
    .select()
    .single();

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/dashboard");
  return { success: true, client: data as Client };
}