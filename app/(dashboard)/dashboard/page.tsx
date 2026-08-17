// app/(dashboard)/dashboard/page.tsx
import React from "react";
import { getInvoices } from "@/actions/invoices";
import { getClients } from "@/actions/client";
import { createClient } from "@/lib/supabase/server";
import { DashboardClientView } from "@/components/dashboard/dashboard-client-view";
import { redirect } from "next/navigation";

// 🔴 CRITICAL: Prevents Next.js from caching user data across different sessions
export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name")
    .eq("id", user.id)
    .single();

  const userFullName =
    profile?.full_name ||
    user.user_metadata?.full_name ||
    user.email?.split("@")[0] ||
    "User";

  const invoices = await getInvoices();
  const clients = await getClients();

  return (
    <DashboardClientView
      userFullName={userFullName}
      key={user.id}
      initialInvoices={invoices}
      initialClients={clients}
    />
  );
}
