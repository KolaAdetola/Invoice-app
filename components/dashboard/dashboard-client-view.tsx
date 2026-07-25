"use client";

import React, { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client"; 
import Link from "next/link";
import {
  Search,
  Bell,
  Plus,
  UserPlus,
  TrendingUp,
  MoreHorizontal,
  Check,
  AlertTriangle,
  Eye,
  CheckCircle2,
  Trash2,
  ArrowRight,
} from "lucide-react";

import { AddClientModal } from "@/components/dashboard/add-client-modal";
import { CreateInvoiceModal } from "@/components/dashboard/create-invoice-modal";

interface DashboardClientViewProps {
  userEmail: string;
  initialInvoices: any[];
  initialClients: any[];
}

export function DashboardClientView({
  userEmail,
  initialInvoices = [],
  initialClients = [],
}: DashboardClientViewProps) {
  // Local state for live reactivity when invoices or clients are created/modified
  const [invoices, setInvoices] = useState<any[]>(initialInvoices);
  const [clients, setClients] = useState<any[]>(initialClients);

  // Sync state if server props change (e.g., via Next.js router.refresh())
  useEffect(() => {
    setInvoices(initialInvoices);
  }, [initialInvoices]);

  useEffect(() => {
    setClients(initialClients);
  }, [initialClients]);

  // Modal states
  const [isClientModalOpen, setIsClientModalOpen] = useState(false);
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);

  // Extract user's display name or email prefix
  const userName = userEmail.split("@")[0] || "Marcus";

  // Helper function to safely format dates
  const formatDate = (dateValue: string | Date | undefined | null) => {
    if (!dateValue) return "N/A";
    const date = new Date(dateValue);
    if (isNaN(date.getTime())) return String(dateValue);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  // Helper function to safely resolve client name
  const getClientName = (row: any) => {
    if (row.client?.name) return row.client.name;
    if (row.clients?.name) return row.clients.name;
    if (row.client_name) return row.client_name;
    if (row.clientName) return row.clientName;
    return "Unknown Client";
  };

  // Handler when a new invoice is created
  const handleInvoiceCreated = (newInvoice?: any) => {
    if (newInvoice) {
      setInvoices((prev) => [newInvoice, ...prev]);
    }
  };

  // Handler when an invoice is marked as PAID
  // Handler when an invoice is marked as PAID
  const handleMarkAsPaid = async (invoiceId: string | number) => {
    // 1. Optimistic UI update for immediate response
    setInvoices((prev) =>
      prev.map((inv) =>
        inv.id === invoiceId ? { ...inv, status: "PAID" } : inv
      )
    );

    // 2. Persist update in Supabase
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("invoices")
        .update({ status: "PAID" })
        .eq("id", invoiceId);

      if (error) {
        console.error("Failed to update status in Supabase:", error.message);
        // Optional: Revert local state if database update failed
        setInvoices((prev) =>
          prev.map((inv) =>
            inv.id === invoiceId ? { ...inv, status: inv.status } : inv
          )
        );
      }
    } catch (err) {
      console.error("Error connecting to Supabase:", err);
    }
  };

  // Handler when an invoice is deleted
  const handleDeleteInvoice = async (invoiceId: string | number) => {
    // 1. Optimistic UI removal
    setInvoices((prev) => prev.filter((inv) => inv.id !== invoiceId));

    // 2. Delete row from Supabase
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("invoices")
        .delete()
        .eq("id", invoiceId);

      if (error) {
        console.error("Failed to delete invoice in Supabase:", error.message);
      }
    } catch (err) {
      console.error("Error connecting to Supabase:", err);
    }
  };

  // Dynamic metric calculations based on reactive local state
  const totalRevenue = invoices
    .filter((inv) => String(inv.status).toUpperCase() === "PAID")
    .reduce((acc, inv) => acc + (Number(inv.amount) || 0), 0);

  const pendingAmount = invoices
    .filter((inv) => String(inv.status).toUpperCase() === "PENDING")
    .reduce((acc, inv) => acc + (Number(inv.amount) || 0), 0);

  const overdueAmount = invoices
    .filter((inv) => String(inv.status).toUpperCase() === "OVERDUE")
    .reduce((acc, inv) => acc + (Number(inv.amount) || 0), 0);

  const pendingCount = invoices.filter(
    (inv) => String(inv.status).toUpperCase() === "PENDING"
  ).length;

  const overdueCount = invoices.filter(
    (inv) => String(inv.status).toUpperCase() === "OVERDUE"
  ).length;

  return (
    <div className="min-h-screen bg-[#fbf9f9] w-full text-[#1b1c1c] font-sans">
      {/* 1. Top Bar / Header */}
      <header className="sticky top-0 z-20 flex h-20 items-center justify-between border-b border-[#e7ded2]/60 bg-[#fbf9f9]/80 px-8 backdrop-blur-md">
        <div>
          <div className="flex items-center gap-2 text-[11px] font-semibold tracking-wider text-[#635e54] uppercase">
            <span>PORTAL</span>
            <span>•</span>
            <span className="text-[#162043]">DASHBOARD</span>
          </div>
          <h1 className="font-serif text-3xl font-normal text-[#162043]">
            Dashboard
          </h1>
        </div>

        {/* Search & Actions */}
        <div className="flex items-center gap-4">
          <div className="relative w-80">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#76767f]" />
            <input
              type="text"
              placeholder="Search invoices, clients, or statements..."
              className="w-full rounded-xl border border-[#e7ded2] bg-[#f0eded]/50 py-2.5 pl-10 pr-4 text-xs font-medium text-[#1b1c1c] placeholder-[#76767f] outline-none transition-all focus:border-[#162043] focus:bg-white"
            />
          </div>

          <button className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-[#e7ded2] bg-white text-[#635e54] shadow-xs transition-colors hover:text-[#162043]">
            <Bell className="h-4 w-4" />
            <span className="absolute top-2.5 right-2.5 h-2 w-2 rounded-full bg-red-600 ring-2 ring-white" />
          </button>

          <button
            onClick={() => setIsInvoiceModalOpen(true)}
            className="flex items-center gap-2 rounded-xl bg-[#162043] px-5 py-2.5 text-xs font-bold tracking-wider text-white shadow-sm transition-all hover:bg-[#2c365a]"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" />
            <span>NEW INVOICE</span>
          </button>
        </div>
      </header>

      {/* 2. Main Content Area */}
      <main className="p-8 space-y-6">
        {/* Welcome Banner */}
        <section className="flex items-center justify-between rounded-2xl border border-[#e7ded2] bg-white p-8 shadow-xs">
          <div>
            <span className="text-[10px] font-bold tracking-widest text-[#635e54] uppercase">
              PORTFOLIO OVERVIEW
            </span>
            <h2 className="mt-1 font-serif text-3xl text-[#162043] capitalize">
              Good morning, {userName}.
            </h2>
            <p className="mt-2 text-xs font-medium text-[#635e54]">
              Your active portfolio contains{" "}
              <span className="font-bold text-[#162043]">
                {clients.length} clients
              </span>{" "}
              and{" "}
              <span className="font-bold text-[#162043]">
                {invoices.length} invoices
              </span>
              .
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsClientModalOpen(true)}
              className="flex items-center gap-2 rounded-xl bg-[#efeded] px-5 py-3 text-xs font-bold tracking-wider text-[#162043] transition-colors hover:bg-[#e7ded2]"
            >
              <UserPlus className="h-4 w-4" />
              <span>NEW CLIENT</span>
            </button>
            <button
              onClick={() => setIsInvoiceModalOpen(true)}
              className="flex items-center gap-2 rounded-xl bg-[#162043] px-5 py-3 text-xs font-bold tracking-wider text-white shadow-sm transition-all hover:bg-[#2c365a]"
            >
              <Plus className="h-4 w-4 stroke-[2.5]" />
              <span>CREATE INVOICE</span>
            </button>
          </div>
        </section>

        {/* Metric Cards Grid */}
        <section className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
          {/* Card 1: Net Revenue */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#e7ded2] bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold tracking-widest text-[#635e54] uppercase">
                NET REVENUE
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <TrendingUp className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-6">
              <div className="font-serif text-3xl font-normal text-[#162043]">
                $
                {totalRevenue.toLocaleString("en-US", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </div>
              <div className="mt-3 flex items-center gap-2">
                <span className="rounded-md bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
                  PAID
                </span>
                <span className="text-[11px] text-[#635e54]">
                  settled capital
                </span>
              </div>
            </div>
          </div>

          {/* Card 2: Outstanding */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#e7ded2] bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold tracking-widest text-[#635e54] uppercase">
                OUTSTANDING
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <MoreHorizontal className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-6">
              <div className="font-serif text-3xl font-normal text-[#162043]">
                $
                {pendingAmount.toLocaleString("en-US", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </div>
              <div className="mt-3 flex items-center gap-2">
                <span className="rounded-md bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                  {pendingCount} PENDING
                </span>
                <span className="text-[11px] text-[#635e54]">
                  awaiting wire
                </span>
              </div>
            </div>
          </div>

          {/* Card 3: Clients */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#e7ded2] bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold tracking-widest text-[#635e54] uppercase">
                CLIENTS
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Check className="h-4 w-4 stroke-[2.5]" />
              </div>
            </div>
            <div className="mt-6">
              <div className="font-serif text-3xl font-normal text-[#162043]">
                {clients.length}
              </div>
              <div className="mt-3 flex items-center gap-2">
                <span className="rounded-md bg-blue-100 px-1.5 py-0.5 text-[10px] font-bold text-blue-800">
                  ACTIVE
                </span>
                <span className="text-[11px] text-[#635e54]">
                  accounts onboarded
                </span>
              </div>
            </div>
          </div>

          {/* Card 4: High Priority */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#e7ded2] bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold tracking-widest text-[#635e54] uppercase">
                HIGH PRIORITY
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-50 text-red-500">
                <AlertTriangle className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-6">
              <div className="font-serif text-3xl font-normal text-rose-800">
                $
                {overdueAmount.toLocaleString("en-US", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </div>
              <div className="mt-3 flex items-center gap-2">
                <span className="rounded-md bg-red-100 px-1.5 py-0.5 text-[10px] font-bold text-red-700">
                  {overdueCount} OVERDUE
                </span>
                <span className="text-[11px] text-[#635e54]">
                  requires attention
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Recent Statements Table Section */}
        <section className="rounded-2xl border border-[#e7ded2] bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between pb-6">
            <div>
              <h3 className="font-serif text-2xl text-[#162043]">
                Recent Statements
              </h3>
              <p className="text-xs text-[#635e54]">
                Latest active invoices across all premier clients
              </p>
            </div>

            <Link
              href="/invoices"
              className="group flex items-center gap-2 text-xs font-bold tracking-wider text-[#162043] transition-colors hover:text-[#2c365a]"
            >
              <span>VIEW ALL INVOICES</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#e7ded2]/60 bg-[#fbf9f9] text-[10px] font-bold tracking-widest text-[#635e54] uppercase">
                  <th className="py-3.5 px-4 font-bold">INVOICE ID</th>
                  <th className="py-3.5 px-4 font-bold">CLIENT</th>
                  <th className="py-3.5 px-4 font-bold">DATE ISSUED</th>
                  <th className="py-3.5 px-4 font-bold">DUE DATE</th>
                  <th className="py-3.5 px-4 font-bold">AMOUNT</th>
                  <th className="py-3.5 px-4 font-bold">STATUS</th>
                  <th className="py-3.5 px-4 text-right font-bold">ACTIONS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e7ded2]/50 text-[#1b1c1c]">
                {invoices.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-stone-500">
                      No invoices found. Create one to get started!
                    </td>
                  </tr>
                ) : (
                  invoices.slice(0, 5).map((row) => {
                    const status = String(row.status || "").toUpperCase();
                    const amountValue = Number(row.total) || 0;

                    return (
                      <tr
                        key={row.id}
                        className="transition-colors hover:bg-[#fbf9f9]/60"
                      >
                        <td className="py-4 px-4 font-mono font-medium text-[#162043]">
                          {row.invoice_number || row.id}
                        </td>
                        <td className="py-4 px-4 font-bold text-[#1b1c1c]">
                          {getClientName(row)}
                        </td>
                        <td className="py-4 px-4 text-[#635e54]">
                          {formatDate(row.date_issued || row.created_at)}
                        </td>
                        <td className="py-4 px-4 text-[#635e54]">
                          {formatDate(row.due_date)}
                        </td>
                        <td className="py-4 px-4 font-bold text-[#162043]">
                          $
                          {amountValue.toLocaleString("en-US", {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </td>
                        <td className="py-4 px-4">
                          {status === "PENDING" && (
                            <span className="inline-block rounded-full bg-[#fef3c7] px-3 py-1 text-[10px] font-bold text-[#b45309]">
                              PENDING
                            </span>
                          )}
                          {status === "PAID" && (
                            <span className="inline-block rounded-full bg-[#d1fae5] px-3 py-1 text-[10px] font-bold text-[#047857]">
                              PAID
                            </span>
                          )}
                          {status === "OVERDUE" && (
                            <span className="inline-block rounded-full bg-[#ffe4e6] px-3 py-1 text-[10px] font-bold text-[#be123c]">
                              OVERDUE
                            </span>
                          )}
                          {!["PENDING", "PAID", "OVERDUE"].includes(status) && (
                            <span className="inline-block rounded-full bg-gray-100 px-3 py-1 text-[10px] font-bold text-gray-700">
                              {status || "DRAFT"}
                            </span>
                          )}
                        </td>
                        <td className="py-4 px-4 text-right">
                          <div className="flex items-center justify-end gap-3 text-[#76767f]">
                            <Link
                              href={`/invoices/${row.id}`}
                              title="View Invoice"
                              className="transition-colors hover:text-[#162043]"
                            >
                              <Eye className="h-4.5 w-4.5" />
                            </Link>
                            {status !== "PAID" && (
                              <button
                                onClick={() => handleMarkAsPaid(row.id)}
                                title="Mark as Paid"
                                className="text-emerald-600 transition-colors hover:text-emerald-700"
                              >
                                <CheckCircle2 className="h-4.5 w-4.5" />
                              </button>
                            )}
                            <button
                              onClick={() => handleDeleteInvoice(row.id)}
                              title="Delete Invoice"
                              className="text-rose-600 transition-colors hover:text-rose-800"
                            >
                              <Trash2 className="h-4.5 w-4.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      {/* Modal Overlays */}
      <AddClientModal
        isOpen={isClientModalOpen}
        onClose={() => setIsClientModalOpen(false)}
        onClientCreated={(newClient?: any) => {
          if (newClient) setClients((prev) => [...prev, newClient]);
        }}
      />

      <CreateInvoiceModal
        isOpen={isInvoiceModalOpen}
        onClose={() => setIsInvoiceModalOpen(false)}
        clients={clients}
        onInvoiceCreated={handleInvoiceCreated}
      />
    </div>
  );
}