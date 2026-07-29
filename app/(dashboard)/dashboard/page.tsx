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

  const invoices = await getInvoices();
  const clients = await getClients();

  return (
    <DashboardClientView
      userEmail={user.email || "User"}
      key={user.id}
      initialInvoices={invoices}
      initialClients={clients}
    />
  );
}