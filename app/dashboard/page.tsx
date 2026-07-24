"use client"

import React from "react"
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
} from "lucide-react"

// Types
export interface Statement {
  id: string
  client: string
  dateIssued: string
  dueDate: string
  amount: string
  status: "PENDING" | "PAID" | "OVERDUE"
}

// Mock Data for Recent Statements
const mockStatements: Statement[] = [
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
    status: "PAID",
  },
]

export default function DashboardView({
  onNavigate,
}: {
  onNavigate?: (view: string) => void
}) {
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
            onClick={() => onNavigate?.("create-invoice")}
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
            <h2 className="mt-1 font-serif text-3xl text-[#162043]">
              Good morning, Marcus.
            </h2>
            <p className="mt-2 text-xs font-medium text-[#635e54]">
              Your treasury collection rate is sitting at{" "}
              <span className="font-bold text-emerald-600">88.4%</span> for
              October 2024.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button className="flex items-center gap-2 rounded-xl bg-[#efeded] px-5 py-3 text-xs font-bold tracking-wider text-[#162043] transition-colors hover:bg-[#e7ded2]">
              <UserPlus className="h-4 w-4" />
              <span>NEW CLIENT</span>
            </button>
            <button
              onClick={() => onNavigate?.("create-invoice")}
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
                $128,450.00
              </div>
              <div className="mt-3 flex items-center gap-2">
                <span className="rounded-md bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
                  +12.5%
                </span>
                <span className="text-[11px] text-[#635e54]">vs last month</span>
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
                $84,200.00
              </div>
              <div className="mt-3 flex items-center gap-2">
                <span className="rounded-md bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                  3 PENDING
                </span>
                <span className="text-[11px] text-[#635e54]">awaiting wire</span>
              </div>
            </div>
          </div>

          {/* Card 3: Collected */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#e7ded2] bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold tracking-widest text-[#635e54] uppercase">
                COLLECTED
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Check className="h-4 w-4 stroke-[2.5]" />
              </div>
            </div>
            <div className="mt-6">
              <div className="font-serif text-3xl font-normal text-[#162043]">
                $50,500.00
              </div>
              <div className="mt-3 flex items-center gap-2">
                <span className="rounded-md bg-blue-100 px-1.5 py-0.5 text-[10px] font-bold text-blue-800">
                  PAID
                </span>
                <span className="text-[11px] text-[#635e54]">settled in account</span>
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
                $45,000.00
              </div>
              <div className="mt-3 flex items-center gap-2">
                <span className="rounded-md bg-red-100 px-1.5 py-0.5 text-[10px] font-bold text-red-700">
                  1 OVERDUE
                </span>
                <span className="text-[11px] text-[#635e54]">requires attention</span>
              </div>
            </div>
          </div>
        </section>

        {/* Charts Section */}
        <section className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {/* Revenue Trend Chart */}
          <div className="rounded-2xl border border-[#e7ded2] bg-white p-6 shadow-xs lg:col-span-2">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-serif text-2xl text-[#162043]">
                  Revenue Trend
                </h3>
                <p className="text-xs text-[#635e54]">
                  Monthly collection volume trajectory
                </p>
              </div>

              <div className="flex rounded-xl bg-[#efeded] p-1 text-xs">
                <button className="rounded-lg bg-white px-3 py-1 font-semibold text-[#162043] shadow-xs">
                  6 Months
                </button>
                <button className="px-3 py-1 font-medium text-[#635e54] hover:text-[#162043]">
                  1 Year
                </button>
              </div>
            </div>

            <div className="mt-8 flex h-64 items-center justify-center rounded-xl border border-dashed border-[#e7ded2] bg-[#fbf9f9]/50 text-xs font-medium text-[#76767f]">
              [ Recharts / Chart Container ]
            </div>
          </div>

          {/* Collections Ratio Chart */}
          <div className="rounded-2xl border border-[#e7ded2] bg-white p-6 shadow-xs">
            <div>
              <h3 className="font-serif text-2xl text-[#162043]">
                Collections Ratio
              </h3>
              <p className="text-xs text-[#635e54]">
                Paid vs Outstanding Capital
              </p>
            </div>

            <div className="mt-8 flex h-64 items-center justify-center rounded-xl border border-dashed border-[#e7ded2] bg-[#fbf9f9]/50 text-xs font-medium text-[#76767f]">
              [ Donut / Pie Chart Container ]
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

            <button
              onClick={() => onNavigate?.("invoices")}
              className="group flex items-center gap-2 text-xs font-bold tracking-wider text-[#162043] transition-colors hover:text-[#2c365a]"
            >
              <span>VIEW ALL INVOICES</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>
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
                {mockStatements.map((row) => (
                  <tr
                    key={row.id}
                    className="transition-colors hover:bg-[#fbf9f9]/60"
                  >
                    <td className="py-4 px-4 font-mono font-medium text-[#162043]">
                      {row.id}
                    </td>
                    <td className="py-4 px-4 font-bold text-[#1b1c1c]">
                      {row.client}
                    </td>
                    <td className="py-4 px-4 text-[#635e54]">{row.dateIssued}</td>
                    <td className="py-4 px-4 text-[#635e54]">{row.dueDate}</td>
                    <td className="py-4 px-4 font-bold text-[#162043]">
                      {row.amount}
                    </td>
                    <td className="py-4 px-4">
                      {row.status === "PENDING" && (
                        <span className="inline-block rounded-full bg-[#fef3c7] px-3 py-1 text-[10px] font-bold text-[#b45309]">
                          PENDING
                        </span>
                      )}
                      {row.status === "PAID" && (
                        <span className="inline-block rounded-full bg-[#d1fae5] px-3 py-1 text-[10px] font-bold text-[#047857]">
                          PAID
                        </span>
                      )}
                      {row.status === "OVERDUE" && (
                        <span className="inline-block rounded-full bg-[#ffe4e6] px-3 py-1 text-[10px] font-bold text-[#be123c]">
                          OVERDUE
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-4 text-right">
                      <div className="flex items-center justify-end gap-3 text-[#76767f]">
                        <button
                          onClick={() => onNavigate?.("invoice-details")}
                          title="View Invoice"
                          className="transition-colors hover:text-[#162043]"
                        >
                          <Eye className="h-4.5 w-4.5" />
                        </button>
                        {row.status !== "PAID" && (
                          <button
                            title="Mark as Paid"
                            className="text-emerald-600 transition-colors hover:text-emerald-700"
                          >
                            <CheckCircle2 className="h-4.5 w-4.5" />
                          </button>
                        )}
                        <button
                          title="Delete Invoice"
                          className="text-rose-600 transition-colors hover:text-rose-800"
                        >
                          <Trash2 className="h-4.5 w-4.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  )
}