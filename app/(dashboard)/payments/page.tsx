"use client"

import React, { useState, useEffect, useMemo } from "react"
import { TrendingUp, Loader2, CheckCircle2 } from "lucide-react"
import { createClient } from "@/lib/supabase/client"

// Transaction Interface matching live Supabase records
export interface Transaction {
  id: string
  partner: string
  initials: string
  method: string
  dateTime: string
  amount: string
  rawAmount: number
  status: "PAID" | "PENDING" | "OVERDUE"
}

// Activity Feed Item Type
export interface ActivityItem {
  id: string
  title: string
  time: string
  description: string
}

type FilterTab = "ALL" | "PAID" | "PENDING" | "OVERDUE"

export default function PaymentsPage() {
  const [activeTab, setActiveTab] = useState<FilterTab>("ALL")
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [activities, setActivities] = useState<ActivityItem[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const supabase = createClient()

  // 1. Fetch live invoice & client data from Supabase scoped to current user
  const fetchLedgerData = async () => {
    setIsLoading(true)
    try {
      // Step 0: Get current authenticated user
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser()

      if (userError || !user) {
        console.error("User not authenticated:", userError?.message)
        setIsLoading(false)
        return
      }

      // Step A: Fetch invoices owned by the current user
      // Note: Replace "user_id" below if your database column uses a different name (e.g., "created_by")
      const { data: invoiceData, error: invoiceError } = await supabase
        .from("invoices")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })

      if (invoiceError) {
        console.error("Error fetching invoices:", invoiceError.message)
        setIsLoading(false)
        return
      }

      // Step B: Fetch clients owned by the current user
      const { data: clientsData, error: clientError } = await supabase
        .from("clients")
        .select("*")
        .eq("user_id", user.id)

      if (clientError) {
        console.error("Error fetching clients:", clientError.message)
      }

      // Map clients into a fast lookup map (handles both client_id and client fields)
      const clientMap = new Map((clientsData || []).map((c: any) => [c.id, c]))

      if (invoiceData) {
        // Map DB items to UI transaction structure safely
        const mappedTx: Transaction[] = invoiceData.map((inv: any) => {
          const clientObj =
            clientMap.get(inv.client_id) ||
            clientMap.get(inv.client) ||
            inv.clients

          const partnerName =
            clientObj?.name || clientObj?.contact_person || inv.client_name || "Client Account"

          // Generate Initials
          const initials = partnerName
            .split(" ")
            .map((n: string) => n[0])
            .join("")
            .substring(0, 2)
            .toUpperCase()

          // Fallback through common amount column names
          const rawAmt = Number(inv.total ?? inv.amount ?? inv.subtotal ?? 0)
          const formattedAmt = `$${rawAmt.toLocaleString("en-US", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}`

          // Parse status
          let statusUpper: "PAID" | "PENDING" | "OVERDUE" = "PENDING"
          const dbStatus = String(inv.status || "").toUpperCase()
          if (["PAID", "COMPLETED", "SETTLED"].includes(dbStatus)) {
            statusUpper = "PAID"
          } else if (["OVERDUE", "EXPIRED"].includes(dbStatus)) {
            statusUpper = "OVERDUE"
          }

          // Format Date
          const txDate = inv.created_at
            ? new Date(inv.created_at).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              }) +
              " • " +
              new Date(inv.created_at).toLocaleTimeString("en-US", {
                hour: "2-digit",
                minute: "2-digit",
                hour12: false,
              })
            : "N/A"

          return {
            id: String(inv.id),
            partner: partnerName,
            initials: initials || "PA",
            method: inv.payment_method || inv.method || "Wire Transfer",
            dateTime: txDate,
            amount: formattedAmt,
            rawAmount: rawAmt,
            status: statusUpper,
          }
        })

        setTransactions(mappedTx)

        // Build activity feed from invoices
        const activityList: ActivityItem[] = invoiceData.slice(0, 5).map((inv: any, idx: number) => {
          const clientObj =
            clientMap.get(inv.client_id) ||
            clientMap.get(inv.client) ||
            inv.clients

          const pName = clientObj?.name || inv.client_name || "Partner"
          const amt = Number(inv.total ?? inv.amount ?? 0).toLocaleString("en-US", {
            minimumFractionDigits: 2,
          })
          const invNum = inv.invoice_number || `#INV-${inv.id}`

          const timeLabel = inv.created_at
            ? new Date(inv.created_at).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
              })
            : "Recently"

          const statusStr = String(inv.status || "").toUpperCase()

          if (["PAID", "SETTLED", "COMPLETED"].includes(statusStr)) {
            return {
              id: String(idx),
              title: "Payment Confirmed",
              time: timeLabel,
              description: `${pName} settled ${invNum} ($${amt}) via ${inv.payment_method || "Wire Transfer"}.`,
            }
          } else if (["OVERDUE", "EXPIRED"].includes(statusStr)) {
            return {
              id: String(idx),
              title: "Overdue Notice Escalated",
              time: timeLabel,
              description: `${invNum} for ${pName} ($${amt}) is overdue and marked high priority.`,
            }
          } else {
            return {
              id: String(idx),
              title: "Invoice Issued",
              time: timeLabel,
              description: `Issued ${invNum} to ${pName} for $${amt}. Pending settlement.`,
            }
          }
        })

        setActivities(activityList)
      }
    } catch (err) {
      console.error("Unexpected error in ledger:", err)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchLedgerData()
  }, [])

  // 2. Interactive Handlers: Mark Transaction as Paid with Optimistic UI Update
  const handleMarkAsPaid = async (id: string) => {
    const previousTransactions = [...transactions]

    // Optimistically update local state
    setTransactions((prev) =>
      prev.map((tx) => (tx.id === id ? { ...tx, status: "PAID" as const } : tx))
    )

    // Sync changes to Supabase database
    const { error } = await supabase
      .from("invoices")
      .update({ status: "paid" })
      .eq("id", id)

    if (error) {
      console.error("Failed to mark transaction as paid:", error.message)
      alert(`Could not update transaction: ${error.message}`)
      // Rollback on database update failure
      setTransactions(previousTransactions)
    }
  }

  // 3. Computed KPI Metrics
  const settledVolume = useMemo(() => {
    return transactions
      .filter((tx) => tx.status === "PAID")
      .reduce((sum, tx) => sum + tx.rawAmount, 0)
  }, [transactions])

  const pendingVolume = useMemo(() => {
    return transactions
      .filter((tx) => tx.status === "PENDING" || tx.status === "OVERDUE")
      .reduce((sum, tx) => sum + tx.rawAmount, 0)
  }, [transactions])

  const collectionEfficiency = useMemo(() => {
    if (transactions.length === 0) return "100%"
    const paidCount = transactions.filter((t) => t.status === "PAID").length
    return `${Math.round((paidCount / transactions.length) * 100)}%`
  }, [transactions])

  // Annual goal dynamic percentage calculation (target set to $200,000 baseline)
  const annualGoalTarget = 200000
  const goalPercentage = useMemo(() => {
    if (annualGoalTarget <= 0) return 0
    const pct = Math.round((settledVolume / annualGoalTarget) * 100)
    return Math.min(pct, 100)
  }, [settledVolume])

  // 4. Filtered transactions list based on active tab
  const filteredTransactions = useMemo(() => {
    if (activeTab === "ALL") return transactions
    return transactions.filter((tx) => tx.status === activeTab)
  }, [activeTab, transactions])

  return (
    <div className="min-h-screen bg-[#fbf9f9] text-[#1b1c1c] p-8 space-y-6 font-sans">
      {/* 1. Header Banner */}
      <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-[#e7ded2] bg-white p-8 shadow-xs">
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
                className={`rounded-lg px-5 py-1.5 text-xs font-bold transition-all cursor-pointer ${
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
              $
              {settledVolume.toLocaleString("en-US", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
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
              $
              {pendingVolume.toLocaleString("en-US", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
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
              {goalPercentage}% Achieved
            </h2>
          </div>
          {/* Progress Bar */}
          <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[#e7ded2]/60">
            <div
              className="h-full rounded-full bg-[#162043] transition-all duration-500"
              style={{ width: `${goalPercentage}%` }}
            />
          </div>
        </div>
      </section>

      {/* 3. Main Content Grid (Transaction Log + Sidebars) */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Column: Transaction Log Table (Spans 2 Cols) */}
        <div className="lg:col-span-2 rounded-2xl border border-[#e7ded2] bg-white shadow-xs overflow-hidden flex flex-col">
          <div className="p-6 border-b border-[#e7ded2]/60 flex items-center justify-between">
            <div>
              <h3 className="font-serif text-xl font-normal text-[#162043]">
                Transaction Log
              </h3>
              <p className="text-xs text-[#635e54] mt-0.5">
                Complete history of incoming wires, cards, and ACH debits
              </p>
            </div>
          </div>

          <div className="overflow-x-auto flex-1">
            {isLoading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="h-8 w-8 animate-spin text-[#162043]" />
              </div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#e7ded2]/60 bg-[#fbf9f9] text-[10px] font-bold tracking-widest text-[#635e54] uppercase">
                    <th className="py-3.5 px-6 font-bold">PARTNER</th>
                    <th className="py-3.5 px-6 font-bold">METHOD</th>
                    <th className="py-3.5 px-6 font-bold">DATE & TIME</th>
                    <th className="py-3.5 px-6 font-bold">AMOUNT</th>
                    <th className="py-3.5 px-6 font-bold">STATUS</th>
                    <th className="py-3.5 px-6 text-right font-bold">ACTION</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e7ded2]/50 text-[#1b1c1c]">
                  {filteredTransactions.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-stone-500">
                        No transactions found for this filter.
                      </td>
                    </tr>
                  ) : (
                    filteredTransactions.map((tx) => (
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

                        {/* In-line Actions */}
                        <td className="py-4 px-6 text-right">
                          {tx.status !== "PAID" ? (
                            <button
                              onClick={() => handleMarkAsPaid(tx.id)}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-100 transition-colors cursor-pointer"
                              title="Mark as Paid"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              <span>Settle</span>
                            </button>
                          ) : (
                            <span className="text-[10px] text-[#76767f] font-medium">
                              Cleared
                            </span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            )}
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
                <span className="font-bold text-emerald-700">
                  {collectionEfficiency}
                </span>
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
              {activities.length === 0 ? (
                <p className="text-xs text-[#76767f] py-4">No recent activity logged.</p>
              ) : (
                activities.map((activity) => (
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
                ))
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}