"use client"

import React, { useState, useEffect, useMemo } from "react"
import Link from "next/link"
import { Search, Plus, Eye, CheckCircle2, Trash2, Loader2 } from "lucide-react"
import { createClient } from "@/lib/supabase/client" // Adjust import path if needed

// Flexible Invoice Interface supporting Supabase fields
export interface Invoice {
  id: string | number
  invoice_number?: string
  client?: { name: string } | string
  clients?: { name: string }
  client_name?: string
  date_issued?: string
  created_at?: string
  due_date?: string
  amount?: number | string
  total?: number | string
  status?: string
}

type FilterTab = "ALL" | "Pending" | "Paid" | "Overdue" | "Draft"

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<FilterTab>("ALL")
  const [searchQuery, setSearchQuery] = useState("")

  const supabase = createClient()

  // 1. Fetch Invoices from Supabase on mount
  useEffect(() => {
    async function fetchInvoices() {
      setIsLoading(true)
      try {
        const { data, error } = await supabase
          .from("invoices")
          .select("*, clients(name)")
          .order("created_at", { ascending: false })

        if (error) {
          console.error("Error fetching invoices:", error.message)
        } else if (data) {
          setInvoices(data)
        }
      } catch (err) {
        console.error("Unexpected error fetching invoices:", err)
      } finally {
        setIsLoading(false)
      }
    }

    fetchInvoices()
  }, [])

  // Helpers for normalizing dynamic Supabase field values
  const getInvoiceNumber = (inv: Invoice) =>
    inv.invoice_number || String(inv.id)

  const getClientName = (inv: Invoice) => {
    if (typeof inv.client === "string") return inv.client
    if (inv.client?.name) return inv.client.name
    if (inv.clients?.name) return inv.clients.name
    if (inv.client_name) return inv.client_name
    return "Unknown Client"
  }

  const getInvoiceAmount = (inv: Invoice): number => {
    const val = inv.amount ?? inv.total ?? 0
    return Number(val) || 0
  }

  const normalizeStatus = (status?: string) =>
    String(status || "").trim().toUpperCase()

  const formatDate = (dateValue?: string) => {
    if (!dateValue) return "N/A"
    const date = new Date(dateValue)
    if (isNaN(date.getTime())) return dateValue
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
    })
  }

  // Filter logic using normalized helpers
  const filteredInvoices = useMemo(() => {
    return invoices.filter((inv) => {
      const status = normalizeStatus(inv.status)

      // 1. Tab filter
      const matchesTab =
        activeTab === "ALL" || status === activeTab.toUpperCase()

      // 2. Search query filter
      const invNum = getInvoiceNumber(inv).toLowerCase()
      const clientName = getClientName(inv).toLowerCase()
      const query = searchQuery.toLowerCase()

      const matchesSearch = invNum.includes(query) || clientName.includes(query)

      return matchesTab && matchesSearch
    })
  }, [invoices, activeTab, searchQuery])

  // Handlers with Optimistic Updates + Supabase persistence
  const handleMarkPaid = async (id: string | number) => {
    // Optimistic UI update
    setInvoices((prev) =>
      prev.map((inv) => (inv.id === id ? { ...inv, status: "PAID" } : inv))
    )

    const { error } = await supabase
      .from("invoices")
      .update({ status: "PAID" })
      .eq("id", id)

    if (error) {
      console.error("Failed to update status in Supabase:", error.message)
      // Rollback on error
      setInvoices((prev) => [...prev])
    }
  }

  const handleDelete = async (id: string | number) => {
    // Optimistic UI update
    setInvoices((prev) => prev.filter((inv) => inv.id !== id))

    const { error } = await supabase.from("invoices").delete().eq("id", id)

    if (error) {
      console.error("Failed to delete invoice from Supabase:", error.message)
    }
  }

  return (
    <div className="min-h-screen w-full bg-[#fbf9f9] text-[#1b1c1c] p-8 space-y-6">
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

        <button className="flex items-center gap-2 rounded-xl bg-[#162043] px-6 py-3 text-xs font-bold tracking-wider text-white shadow-sm transition-all hover:bg-[#2c365a] active:scale-[0.99]">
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
              const isActive = activeTab === tab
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
              )
            }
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
            className="w-full rounded-xl border border-[#e7ded2] bg-white py-2.5 pl-10 pr-4 text-xs font-medium text-[#1b1c1c] placeholder-[#76767f] outline-none transition-all focus:border-[#162043]"
          />
        </div>
      </div>

      {/* 3. Invoices Table */}
      <section className="overflow-hidden rounded-2xl border border-[#e7ded2] bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#e7ded2]/60 bg-[#fbf9f9] text-[10px] font-bold tracking-widest text-[#635e54] uppercase">
                <th className="py-4 px-6 font-bold">INVOICE ID</th>
                <th className="py-4 px-6 font-bold">CLIENT</th>
                <th className="py-4 px-6 font-bold">DATE ISSUED</th>
                <th className="py-4 px-6 font-bold">DUE DATE</th>
                <th className="py-4 px-6 font-bold">AMOUNT</th>
                <th className="py-4 px-6 font-bold">STATUS</th>
                <th className="py-4 px-6 text-right font-bold">ACTIONS</th>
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
                  const status = normalizeStatus(inv.status)
                  const amount = getInvoiceAmount(inv)

                  return (
                    <tr
                      key={inv.id}
                      className="transition-colors hover:bg-[#fbf9f9]/60"
                    >
                      {/* Invoice ID */}
                      <td className="py-4.5 px-6 font-mono font-medium text-[#162043]">
                        {getInvoiceNumber(inv)}
                      </td>

                      {/* Client Name */}
                      <td className="py-4.5 px-6 font-bold text-[#1b1c1c]">
                        {getClientName(inv)}
                      </td>

                      {/* Dates */}
                      <td className="py-4.5 px-6 text-[#635e54]">
                        {formatDate(inv.date_issued || inv.created_at)}
                      </td>
                      <td className="py-4.5 px-6 text-[#635e54]">
                        {formatDate(inv.due_date)}
                      </td>

                      {/* Amount */}
                      <td className="py-4.5 px-6 font-bold text-[#162043]">
                        $
                        {amount.toLocaleString("en-US", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </td>

                      {/* Status Badge */}
                      <td className="py-4.5 px-6">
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
                          status
                        ) && (
                          <span className="inline-block rounded-full bg-gray-100 px-3 py-1 text-[10px] font-bold text-gray-700">
                            {status || "DRAFT"}
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="py-4.5 px-6 text-right">
                        <div className="flex items-center justify-end gap-3 text-[#76767f]">
                          <Link
                            href={`/invoices/${inv.id}`}
                            title="View Statement"
                            className="transition-colors hover:text-[#162043]"
                          >
                            <Eye className="h-4.5 w-4.5" />
                          </Link>

                          {status !== "PAID" && (
                            <button
                              onClick={() => handleMarkPaid(inv.id)}
                              title="Mark as Paid"
                              className="text-emerald-600 transition-colors hover:text-emerald-700"
                            >
                              <CheckCircle2 className="h-4.5 w-4.5" />
                            </button>
                          )}

                          <button
                            onClick={() => handleDelete(inv.id)}
                            title="Delete Statement"
                            className="text-rose-600 transition-colors hover:text-rose-800"
                          >
                            <Trash2 className="h-4.5 w-4.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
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
    </div>
  )
}