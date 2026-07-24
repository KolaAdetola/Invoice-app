"use client"

import React, { useState, useMemo } from "react"
import { TrendingUp } from "lucide-react"

// Transaction Record Type
export interface Transaction {
  id: string
  partner: string
  initials: string
  method: string
  dateTime: string
  amount: string
  status: "PAID" | "PENDING" | "OVERDUE"
}

// Activity Feed Item Type
export interface ActivityItem {
  id: string
  title: string
  time: string
  description: string
}

const initialTransactions: Transaction[] = [
  {
    id: "1",
    partner: "Julianne Vancouver",
    initials: "JV",
    method: "Wire Transfer",
    dateTime: "Oct 12, 2024 • 14:23",
    amount: "$18,500.00",
    status: "PAID",
  },
  {
    id: "2",
    partner: "Aurelian Studio",
    initials: "AS",
    method: "Card (*4921)",
    dateTime: "Oct 10, 2024 • 09:12",
    amount: "$12,400.00",
    status: "PENDING",
  },
  {
    id: "3",
    partner: "Sovereign Inc",
    initials: "SI",
    method: "ACH Debit",
    dateTime: "Sep 30, 2024 • 16:45",
    amount: "$45,000.00",
    status: "OVERDUE",
  },
  {
    id: "4",
    partner: "Heritage Oaks",
    initials: "HO",
    method: "Wire Transfer",
    dateTime: "Sep 25, 2024 • 11:30",
    amount: "$32,000.00",
    status: "PAID",
  },
  {
    id: "5",
    partner: "Elysian Fields",
    initials: "EF",
    method: "Wire Transfer",
    dateTime: "Sep 20, 2024 • 10:15",
    amount: "$18,500.00",
    status: "PAID",
  },
]

const activityFeed: ActivityItem[] = [
  {
    id: "1",
    title: "Stripe Payout Initiated",
    time: "2 hours ago",
    description: "$18,500.00 is en route to Chase Private Client ****9012.",
  },
  {
    id: "2",
    title: "Invoice Opened by Client",
    time: "Yesterday at 4:12 PM",
    description: "Julianne Vancouver viewed #INV-2024-082 (3rd time).",
  },
  {
    id: "3",
    title: "Overdue Notice Escalated",
    time: "Oct 11, 2024",
    description: "#INV-2024-079 for Sovereign Inc ($45,000.00) marked high priority.",
  },
  {
    id: "4",
    title: "Payment Confirmed",
    time: "Oct 10, 2024",
    description: "Heritage Oaks settled #INV-2024-078 via Wire Transfer.",
  },
]

type FilterTab = "ALL" | "PAID" | "PENDING" | "OVERDUE"

export default function PaymentsPage() {
  const [activeTab, setActiveTab] = useState<FilterTab>("ALL")

  // Filter transactions based on top right tabs
  const filteredTransactions = useMemo(() => {
    if (activeTab === "ALL") return initialTransactions
    return initialTransactions.filter((tx) => tx.status === activeTab)
  }, [activeTab])

  return (
    <div className="min-h-screen bg-[#fbf9f9] text-[#1b1c1c] p-8 space-y-6 font-sans">
      {/* 1. Header Banner */}
      <section className="flex items-center justify-between rounded-2xl border border-[#e7ded2] bg-white p-8 shadow-xs">
        <div>
          <span className="text-[10px] font-bold tracking-widest text-[#635e54] uppercase">
            FINANCIAL LEDGER
          </span>
          <h1 className="mt-1 font-serif text-3xl font-normal text-[#162043]">
            Payments Overview
          </h1>
          <p className="mt-1 text-xs font-medium text-[#635e54]">
            Real-time transaction tracking and treasury settlement records.
          </p>
        </div>

        {/* Status Filter Buttons */}
        <div className="inline-flex rounded-xl border border-[#e7ded2] bg-[#f0eded]/60 p-1">
          {(["ALL", "PAID", "PENDING", "OVERDUE"] as FilterTab[]).map((tab) => {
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
                {tab}
              </button>
            )
          })}
        </div>
      </section>

      {/* 2. Top KPI Cards */}
      <section className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {/* Total Settled Volume */}
        <div className="rounded-2xl border border-[#e7ded2] bg-white p-6 shadow-xs flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-bold tracking-widest text-[#635e54] uppercase">
              TOTAL SETTLED VOLUME
            </span>
            <h2 className="mt-3 font-serif text-3xl font-normal text-[#162043]">
              $142,850.00
            </h2>
          </div>
          <div className="mt-4 flex items-center gap-1 text-xs font-bold text-emerald-700">
            <TrendingUp className="h-4 w-4" />
            <span>+12.4% vs previous cycle</span>
          </div>
        </div>

        {/* En Route / Processing */}
        <div className="rounded-2xl border border-[#e7ded2] bg-white p-6 shadow-xs flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-bold tracking-widest text-[#635e54] uppercase">
              EN ROUTE / PROCESSING
            </span>
            <h2 className="mt-3 font-serif text-3xl font-normal text-[#162043]">
              $28,400.00
            </h2>
          </div>
          <p className="mt-4 text-xs text-[#635e54]">
            Expected clearance within 48 hours
          </p>
        </div>

        {/* Annual Treasury Goal */}
        <div className="rounded-2xl border border-[#e7ded2] bg-white p-6 shadow-xs flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-bold tracking-widest text-[#635e54] uppercase">
              ANNUAL TREASURY GOAL
            </span>
            <h2 className="mt-3 font-serif text-3xl font-normal text-[#162043]">
              84% Achieved
            </h2>
          </div>
          {/* Progress Bar */}
          <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[#e7ded2]/60">
            <div
              className="h-full rounded-full bg-[#162043]"
              style={{ width: "84%" }}
            />
          </div>
        </div>
      </section>

      {/* 3. Main Content Grid (Transaction Log + Sidebars) */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Column: Transaction Log Table (Spans 2 Cols) */}
        <div className="lg:col-span-2 rounded-2xl border border-[#e7ded2] bg-white shadow-xs overflow-hidden flex flex-col">
          <div className="p-6 border-b border-[#e7ded2]/60">
            <h3 className="font-serif text-xl font-normal text-[#162043]">
              Transaction Log
            </h3>
            <p className="text-xs text-[#635e54] mt-0.5">
              Complete history of incoming wires, cards, and ACH debits
            </p>
          </div>

          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#e7ded2]/60 bg-[#fbf9f9] text-[10px] font-bold tracking-widest text-[#635e54] uppercase">
                  <th className="py-3.5 px-6 font-bold">PARTNER</th>
                  <th className="py-3.5 px-6 font-bold">METHOD</th>
                  <th className="py-3.5 px-6 font-bold">DATE & TIME</th>
                  <th className="py-3.5 px-6 font-bold">AMOUNT</th>
                  <th className="py-3.5 px-6 font-bold">STATUS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e7ded2]/50 text-[#1b1c1c]">
                {filteredTransactions.map((tx) => (
                  <tr
                    key={tx.id}
                    className="transition-colors hover:bg-[#fbf9f9]/60"
                  >
                    {/* Partner Avatar + Name */}
                    <td className="py-4 px-6 font-medium">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#f0eded] text-[10px] font-bold text-[#635e54]">
                          {tx.initials}
                        </div>
                        <span className="font-bold text-[#1b1c1c]">
                          {tx.partner}
                        </span>
                      </div>
                    </td>

                    {/* Method */}
                    <td className="py-4 px-6 text-[#635e54]">{tx.method}</td>

                    {/* Date & Time */}
                    <td className="py-4 px-6 text-[#635e54]">{tx.dateTime}</td>

                    {/* Amount */}
                    <td className="py-4 px-6 font-bold text-[#162043]">
                      {tx.amount}
                    </td>

                    {/* Status Badge */}
                    <td className="py-4 px-6">
                      {tx.status === "PAID" && (
                        <span className="inline-block rounded-full bg-[#d1fae5] px-3 py-1 text-[10px] font-bold text-[#047857]">
                          PAID
                        </span>
                      )}
                      {tx.status === "PENDING" && (
                        <span className="inline-block rounded-full bg-[#fef3c7] px-3 py-1 text-[10px] font-bold text-[#b45309]">
                          PENDING
                        </span>
                      )}
                      {tx.status === "OVERDUE" && (
                        <span className="inline-block rounded-full bg-[#ffe4e6] px-3 py-1 text-[10px] font-bold text-[#be123c]">
                          OVERDUE
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Column: Treasury Health & Activity Feed */}
        <div className="space-y-6">
          {/* Treasury Health Card */}
          <div className="rounded-2xl border border-[#e7ded2] bg-white p-6 shadow-xs">
            <h3 className="font-serif text-xl font-normal text-[#162043]">
              Treasury Health
            </h3>

            <div className="mt-5 space-y-4 divide-y divide-[#e7ded2]/60 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[#635e54] font-medium">
                  Collection Efficiency
                </span>
                <span className="font-bold text-emerald-700">92.4%</span>
              </div>

              <div className="pt-3.5 flex items-center justify-between">
                <span className="text-[#635e54] font-medium">
                  Avg Time to Clearance
                </span>
                <span className="font-bold text-[#162043]">4.2 Days</span>
              </div>

              <div className="pt-3.5 flex items-center justify-between">
                <span className="text-[#635e54] font-medium">
                  Failed / Chargebacks
                </span>
                <span className="font-bold text-emerald-700">0.00%</span>
              </div>
            </div>
          </div>

          {/* Activity Feed Card */}
          <div className="rounded-2xl border border-[#e7ded2] bg-white p-6 shadow-xs">
            <h3 className="font-serif text-xl font-normal text-[#162043]">
              Activity Feed
            </h3>

            <div className="mt-4 space-y-3">
              {activityFeed.map((activity) => (
                <div
                  key={activity.id}
                  className="rounded-xl border border-[#e7ded2]/60 bg-[#fbf9f9] p-3.5 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#162043]">
                      {activity.title}
                    </span>
                    <span className="text-[10px] text-[#76767f]">
                      {activity.time}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-[#635e54] leading-relaxed">
                    {activity.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}