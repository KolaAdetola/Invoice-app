"use client"

import React, { useState, useMemo } from "react"
import { Search, Plus, Eye, CheckCircle2, Trash2 } from "lucide-react"

// Invoice Type Definition
export interface Invoice {
  id: string
  client: string
  dateIssued: string
  dueDate: string
  amount: string
  status: "PENDING" | "PAID" | "OVERDUE" | "DRAFT"
}

// Sample Data matching your screenshot
const initialInvoices: Invoice[] = [
  {
    id: "INV-2024-082",
    client: "Julianne Vancouver",
    dateIssued: "Oct 12, 2024",
    dueDate: "Nov 12, 2024",
    amount: "$24,300.00",
    status: "PENDING",
  },
  {
    id: "INV-2024-081",
    client: "Aurelian Studio",
    dateIssued: "Oct 05, 2024",
    dueDate: "Oct 20, 2024",
    amount: "$12,400.00",
    status: "PENDING",
  },
  {
    id: "INV-2024-080",
    client: "Elysian Fields",
    dateIssued: "Sep 28, 2024",
    dueDate: "Oct 14, 2024",
    amount: "$18,500.00",
    status: "PAID",
  },
  {
    id: "INV-2024-079",
    client: "Sovereign Inc",
    dateIssued: "Sep 15, 2024",
    dueDate: "Sep 30, 2024",
    amount: "$45,000.00",
    status: "OVERDUE",
  },
  {
    id: "INV-2024-078",
    client: "Heritage Oaks",
    dateIssued: "Sep 10, 2024",
    dueDate: "Sep 25, 2024",
    amount: "$32,000.00",
    status: "DRAFT",
  },
]

type FilterTab = "ALL" | "Pending" | "Paid" | "Overdue" | "Draft"

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<Invoice[]>(initialInvoices)
  const [activeTab, setActiveTab] = useState<FilterTab>("ALL")
  const [searchQuery, setSearchQuery] = useState("")

  // Filter invoices based on selected tab and search term
  const filteredInvoices = useMemo(() => {
    return invoices.filter((inv) => {
      // 1. Tab filter
      const matchesTab =
        activeTab === "ALL" ||
        inv.status.toLowerCase() === activeTab.toLowerCase()

      // 2. Search query filter
      const matchesSearch =
        inv.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        inv.client.toLowerCase().includes(searchQuery.toLowerCase())

      return matchesTab && matchesSearch
    })
  }, [invoices, activeTab, searchQuery])

  // Handlers for action icons
  const handleMarkPaid = (id: string) => {
    setInvoices((prev) =>
      prev.map((inv) => (inv.id === id ? { ...inv, status: "PAID" } : inv))
    )
  }

  const handleDelete = (id: string) => {
    setInvoices((prev) => prev.filter((inv) => inv.id !== id))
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
              {filteredInvoices.length > 0 ? (
                filteredInvoices.map((inv) => (
                  <tr
                    key={inv.id}
                    className="transition-colors hover:bg-[#fbf9f9]/60"
                  >
                    {/* Invoice ID */}
                    <td className="py-4.5 px-6 font-mono font-medium text-[#162043]">
                      {inv.id}
                    </td>

                    {/* Client Name */}
                    <td className="py-4.5 px-6 font-bold text-[#1b1c1c]">
                      {inv.client}
                    </td>

                    {/* Dates */}
                    <td className="py-4.5 px-6 text-[#635e54]">
                      {inv.dateIssued}
                    </td>
                    <td className="py-4.5 px-6 text-[#635e54]">{inv.dueDate}</td>

                    {/* Amount */}
                    <td className="py-4.5 px-6 font-bold text-[#162043]">
                      {inv.amount}
                    </td>

                    {/* Status Badge */}
                    <td className="py-4.5 px-6">
                      {inv.status === "PENDING" && (
                        <span className="inline-block rounded-full bg-[#fef3c7] px-3 py-1 text-[10px] font-bold text-[#b45309]">
                          PENDING
                        </span>
                      )}
                      {inv.status === "PAID" && (
                        <span className="inline-block rounded-full bg-[#d1fae5] px-3 py-1 text-[10px] font-bold text-[#047857]">
                          PAID
                        </span>
                      )}
                      {inv.status === "OVERDUE" && (
                        <span className="inline-block rounded-full bg-[#ffe4e6] px-3 py-1 text-[10px] font-bold text-[#be123c]">
                          OVERDUE
                        </span>
                      )}
                      {inv.status === "DRAFT" && (
                        <span className="inline-block rounded-full bg-[#f3f4f6] px-3 py-1 text-[10px] font-bold text-[#4b5563]">
                          DRAFT
                        </span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="py-4.5 px-6 text-right">
                      <div className="flex items-center justify-end gap-3 text-[#76767f]">
                        <button
                          title="View Statement"
                          className="transition-colors hover:text-[#162043]"
                        >
                          <Eye className="h-4.5 w-4.5" />
                        </button>

                        {inv.status !== "PAID" && (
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
                ))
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