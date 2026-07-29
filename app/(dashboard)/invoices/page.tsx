"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, Plus, Eye, CheckCircle2, Trash2, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { CreateInvoiceModal } from "@/components/dashboard/create-invoice-modal";

// Flexible Invoice Interface supporting updated Supabase fields
export interface Invoice {
  id: string | number;
  invoice_number?: string;
  client?: { contact_person?: string; name?: string } | string;
  clients?: { contact_person?: string; name?: string };
  client_name?: string;
  date_issued?: string;
  created_at?: string;
  due_date?: string;
  amount?: number | string;
  total?: number | string;
  status?: string;
}

type FilterTab = "ALL" | "Pending" | "Paid" | "Overdue" | "Draft";

export default function InvoicesPage() {
  const router = useRouter();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<FilterTab>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);

  const supabase = createClient();

  // 1. Fetch Invoices and Clients from Supabase on mount
  useEffect(() => {
    async function fetchData() {
      setIsLoading(true);

      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        // 🔴 1. Guard against unauthenticated sessions
        if (!user) {
          console.warn("No active session found.");
          setIsLoading(false);
          return;
        }

        // 🔴 2. Execute parallel queries with proper `.eq("user_id", user.id)` syntax
        const [invoicesRes, clientsRes] = await Promise.all([
          supabase
            .from("invoices")
            .select("*, clients(contact_person)")
            .eq("user_id", user.id) // Scoped to current user
            .order("created_at", { ascending: false }),

          supabase
            .from("clients")
            .select("*")
            .eq("user_id", user.id) // 👈 FIXED: Added the second argument (user.id)
            .order("contact_person", { ascending: true }),
        ]);

        if (invoicesRes.error) {
          console.error("Error fetching invoices:", invoicesRes.error.message);
        } else if (invoicesRes.data) {
          setInvoices(invoicesRes.data);
        }

        if (clientsRes.error) {
          console.error("Error fetching clients:", clientsRes.error.message);
        } else if (clientsRes.data) {
          setClients(clientsRes.data);
        }
      } catch (err) {
        console.error("Unexpected error fetching data:", err);
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, []);

  // Helpers for normalizing dynamic Supabase field values
  const getInvoiceNumber = (inv: Invoice) =>
    inv.invoice_number || String(inv.id);

  const getClientName = (inv: Invoice) => {
    if (typeof inv.client === "string") return inv.client;
    // Checks contact_person first with fallback to name
    if (inv.clients?.contact_person) return inv.clients.contact_person;
    if (inv.client?.contact_person) return inv.client.contact_person;
    if (inv.client?.name) return inv.client.name;
    if (inv.clients?.name) return inv.clients.name;
    if (inv.client_name) return inv.client_name;
    return "Unknown Client";
  };

  const getInvoiceAmount = (inv: Invoice): number => {
    const val = inv.amount ?? inv.total ?? 0;
    return Number(val) || 0;
  };

  const normalizeStatus = (status?: string) =>
    String(status || "")
      .trim()
      .toUpperCase();

  const formatDate = (dateValue?: string) => {
    if (!dateValue) return "N/A";
    const date = new Date(dateValue);
    if (isNaN(date.getTime())) return dateValue;
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
    });
  };

  // Filter logic using normalized helpers
  const filteredInvoices = useMemo(() => {
    return invoices.filter((inv) => {
      const status = normalizeStatus(inv.status);

      // 1. Tab filter
      const matchesTab =
        activeTab === "ALL" || status === activeTab.toUpperCase();

      // 2. Search query filter
      const invNum = getInvoiceNumber(inv).toLowerCase();
      const clientName = getClientName(inv).toLowerCase();
      const query = searchQuery.toLowerCase();

      const matchesSearch =
        invNum.includes(query) || clientName.includes(query);

      return matchesTab && matchesSearch;
    });
  }, [invoices, activeTab, searchQuery]);

  // Handlers
  const handleInvoiceCreated = (newInvoice?: any) => {
    if (newInvoice) {
      setInvoices((prev) => [newInvoice, ...prev]);
    }
  };

  const handleMarkPaid = async (e: React.MouseEvent, id: string | number) => {
    e.stopPropagation(); // Prevents row click navigation
    const previousInvoices = [...invoices];

    // Optimistic UI update
    setInvoices((prev) =>
      prev.map((inv) => (inv.id === id ? { ...inv, status: "PAID" } : inv)),
    );

    // Pass lowercase 'paid' to satisfy database constraint
    const { error } = await supabase
      .from("invoices")
      .update({ status: "paid" })
      .eq("id", id);

    if (error) {
      console.error("Failed to update status in Supabase:", error.message);
      alert(`Failed to update status: ${error.message}`);
      setInvoices(previousInvoices);
    }
  };

  const handleDelete = async (e: React.MouseEvent, id: string | number) => {
    e.stopPropagation(); // Prevents row click navigation
    if (!confirm("Are you sure you want to delete this invoice?")) return;

    const previousInvoices = [...invoices];

    // Optimistic UI update
    setInvoices((prev) => prev.filter((inv) => inv.id !== id));

    const { error } = await supabase.from("invoices").delete().eq("id", id);

    if (error) {
      console.error("Failed to delete invoice from Supabase:", error.message);
      alert(`Failed to delete invoice: ${error.message}`);
      setInvoices(previousInvoices);
    }
  };

  const handleRowClick = (id: string | number) => {
    router.push(`/invoices/${id}`);
  };

  return (
    <div className="min-h-screen w-full bg-[#fbf9f9] p-8 space-y-6 text-[#1b1c1c]">
      {/* 1. Header Banner */}
      <section className="flex items-center justify-between rounded-2xl border border-[#e7ded2] bg-white p-8 shadow-xs">
        <div>
          <span className="text-[10px] font-bold tracking-widest text-[#635e54] uppercase">
            STATEMENT LEDGER
          </span>
          <h1 className="mt-1 font-serif text-3xl font-normal text-[#162043]">
            Invoices Ledger
          </h1>
          <p className="mt-1 text-xs font-medium text-[#635e54]">
            Comprehensive statement history across all client accounts.
          </p>
        </div>

        <button
          onClick={() => setIsInvoiceModalOpen(true)}
          className="flex cursor-pointer items-center gap-2 rounded-xl bg-[#162043] px-6 py-3 text-xs font-bold tracking-wider text-white shadow-sm transition-all hover:bg-[#2c365a] active:scale-[0.99]"
        >
          <Plus className="h-4 w-4 stroke-[2.5]" />
          <span>CREATE STATEMENT</span>
        </button>
      </section>

      {/* 2. Controls Row: Tabs & Search */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {/* Status Filter Tabs */}
        <div className="inline-flex rounded-xl border border-[#e7ded2] bg-[#f0eded]/60 p-1">
          {(["ALL", "Pending", "Paid", "Overdue", "Draft"] as FilterTab[]).map(
            (tab) => {
              const isActive = activeTab === tab;
              return (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`rounded-lg px-5 py-1.5 text-xs font-bold transition-all ${
                    isActive
                      ? "bg-white text-[#162043] shadow-xs"
                      : "text-[#635e54] hover:text-[#162043]"
                  }`}
                >
                  {tab === "ALL" ? "ALL" : tab}
                </button>
              );
            },
          )}
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#76767f]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search invoice # or client..."
            className="w-full rounded-xl border border-[#e7ded2] bg-white py-2.5 pr-4 pl-10 text-xs font-medium text-[#1b1c1c] placeholder-[#76767f] outline-none transition-all focus:border-[#162043]"
          />
        </div>
      </div>

      {/* 3. Invoices Table */}
      <section className="overflow-hidden rounded-2xl border border-[#e7ded2] bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#e7ded2]/60 bg-[#fbf9f9] text-[10px] font-bold tracking-widest text-[#635e54] uppercase">
                <th className="px-6 py-4 font-bold">INVOICE ID</th>
                <th className="px-6 py-4 font-bold">CLIENT</th>
                <th className="px-6 py-4 font-bold">DATE ISSUED</th>
                <th className="px-6 py-4 font-bold">DUE DATE</th>
                <th className="px-6 py-4 font-bold">AMOUNT</th>
                <th className="px-6 py-4 font-bold">STATUS</th>
                <th className="px-6 py-4 text-right font-bold">ACTIONS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e7ded2]/50 text-[#1b1c1c]">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[#76767f]">
                    <div className="flex items-center justify-center gap-2">
                      <Loader2 className="h-5 w-5 animate-spin text-[#162043]" />
                      <span>Loading invoices...</span>
                    </div>
                  </td>
                </tr>
              ) : filteredInvoices.length > 0 ? (
                filteredInvoices.map((inv) => {
                  const status = normalizeStatus(inv.status);
                  const amount = getInvoiceAmount(inv);

                  return (
                    <tr
                      key={inv.id}
                      onClick={() => handleRowClick(inv.id)}
                      className="cursor-pointer transition-colors hover:bg-[#f5f1eb]"
                    >
                      {/* Invoice ID */}
                      <td className="px-6 py-4.5 font-mono font-medium text-[#162043]">
                        {getInvoiceNumber(inv)}
                      </td>

                      {/* Client Name */}
                      <td className="px-6 py-4.5 font-bold text-[#1b1c1c]">
                        {getClientName(inv)}
                      </td>

                      {/* Dates */}
                      <td className="px-6 py-4.5 text-[#635e54]">
                        {formatDate(inv.date_issued || inv.created_at)}
                      </td>
                      <td className="px-6 py-4.5 text-[#635e54]">
                        {formatDate(inv.due_date)}
                      </td>

                      {/* Amount */}
                      <td className="px-6 py-4.5 font-bold text-[#162043]">
                        ₦
                        {amount.toLocaleString("en-NG", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </td>

                      {/* Status Badge */}
                      <td className="px-6 py-4.5">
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
                        {status === "DRAFT" && (
                          <span className="inline-block rounded-full bg-[#f3f4f6] px-3 py-1 text-[10px] font-bold text-[#4b5563]">
                            DRAFT
                          </span>
                        )}
                        {!["PENDING", "PAID", "OVERDUE", "DRAFT"].includes(
                          status,
                        ) && (
                          <span className="inline-block rounded-full bg-gray-100 px-3 py-1 text-[10px] font-bold text-gray-700">
                            {status || "DRAFT"}
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4.5 text-right">
                        <div className="flex items-center justify-end gap-3 text-[#76767f]">
                          <Link
                            href={`/invoices/${inv.id}`}
                            onClick={(e) => e.stopPropagation()}
                            title="View Statement"
                            className="transition-colors hover:text-[#162043]"
                          >
                            <Eye className="h-4.5 w-4.5" />
                          </Link>

                          {status !== "PAID" && (
                            <button
                              onClick={(e) => handleMarkPaid(e, inv.id)}
                              title="Mark as Paid"
                              className="cursor-pointer text-emerald-600 transition-colors hover:text-emerald-700"
                            >
                              <CheckCircle2 className="h-4.5 w-4.5" />
                            </button>
                          )}

                          <button
                            onClick={(e) => handleDelete(e, inv.id)}
                            title="Delete Statement"
                            className="cursor-pointer text-rose-600 transition-colors hover:text-rose-800"
                          >
                            <Trash2 className="h-4.5 w-4.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td
                    colSpan={7}
                    className="py-8 text-center text-xs font-medium text-[#76767f]"
                  >
                    No statements found matching your filter criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Modal Overlay */}
      <CreateInvoiceModal
        isOpen={isInvoiceModalOpen}
        onClose={() => setIsInvoiceModalOpen(false)}
        clients={clients}
        onInvoiceCreated={handleInvoiceCreated}
      />
    </div>
  );
}
