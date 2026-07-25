// app/(dashboard)/dashboard/page.tsx
import React from "react";
import { getInvoices } from "@/actions/invoices";
import { getClients } from "@/actions/client";
import { createClient } from "@/lib/supabase/server";
import { DashboardClientView } from "@/components/dashboard/dashboard-client-view";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const invoices = await getInvoices();
  const clients = await getClients();

  return (
    <DashboardClientView
      userEmail={user?.email || "User"}
      initialInvoices={invoices}
      initialClients={clients}
    />
  );
}