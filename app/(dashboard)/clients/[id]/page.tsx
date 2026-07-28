"use client"

import React, { useState, useEffect, useMemo } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import {
  ArrowLeft,
  Edit3,
  Plus,
  Mail,
  Phone,
  MapPin,
  FileText,
  Loader2,
  CheckCircle2,
  Eye,
} from "lucide-react"

import { createClient } from "@/lib/supabase/client" // Adjust path if needed
import { CreateInvoiceModal } from "@/components/dashboard/create-invoice-modal"

export default function ClientDetailPage() {
  const params = useParams()
  const clientId = params?.id

  const [client, setClient] = useState<any>(null)
  const [invoices, setInvoices] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<"analytics" | "invoices" | "payments">("analytics")
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false)

  const supabase = createClient()

  // Fetch client details & associated invoices from Supabase
  const fetchClientDetails = async () => {
    if (!clientId) return
    setIsLoading(true)

    try {
      // 1. Fetch client profile
      const { data: clientData, error: clientError } = await supabase
        .from("clients")
        .select("*")
        .eq("id", clientId)
        .single()

      if (clientError) throw clientError

      // 2. Fetch invoices related to this client
      const { data: invoiceData, error: invoiceError } = await supabase
        .from("invoices")
        .select("*")
        .eq("client_id", clientId)
        .order("created_at", { ascending: false })

      if (invoiceError) {
        console.warn("Could not fetch client invoices:", invoiceError.message)
      }

      setClient(clientData)
      setInvoices(invoiceData || [])
    } catch (err: any) {
      console.error("Error loading client profile:", err.message)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchClientDetails()
  }, [clientId])

  // Normalized Field Helpers
  const clientName = client?.name || "Client Profile"
  const contactPerson = client?.contact_person || client?.contactPerson || clientName
  const category = (client?.category || "VIP").toUpperCase()
  const createdDate = client?.created_at
    ? new Date(client.created_at).toLocaleDateString("en-US", {
        month: "short",
        year: "numeric",
      })
    : "Jan 2022"

  // Financial Calculations
  const lifetimeValue = useMemo(() => {
    return invoices
      .filter((inv) =>
        ["PAID", "COMPLETED", "SETTLED"].includes(
          String(inv.status || "").toUpperCase()
        )
      )
      .reduce((sum, inv) => sum + (Number(inv.amount || inv.total) || 0), 0)
  }, [invoices])

  const outstandingValue = useMemo(() => {
    return invoices
      .filter((inv) =>
        ["PENDING", "UNPAID", "OVERDUE"].includes(
          String(inv.status || "").toUpperCase()
        )
      )
      .reduce((sum, inv) => sum + (Number(inv.amount || inv.total) || 0), 0)
  }, [invoices])

  const paidInvoices = useMemo(
    () => invoices.filter((i) => String(i.status).toUpperCase() === "PAID"),
    [invoices]
  )

  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-[#fbf9f9]">
        <Loader2 className="h-8 w-8 animate-spin text-[#162043]" />
      </div>
    )
  }

  if (!client) {
    return (
      <div className="flex h-screen flex-col items-center justify-center bg-[#fbf9f9] space-y-4">
        <p className="text-stone-600">Client profile not found.</p>
        <Link
          href="/clients"
          className="flex items-center gap-2 text-xs font-bold text-[#162043]"
        >
          <ArrowLeft className="h-4 w-4" /> BACK TO CLIENT DIRECTORY
        </Link>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#fbf9f9] text-[#1b1c1c] p-8 space-y-8 font-sans">
      {/* 1. Top Header Controls */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <Link
            href="/clients"
            className="group flex items-center gap-2 text-[10px] font-bold tracking-wider text-[#635e54] hover:text-[#162043] uppercase"
          >
            <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-1" />
            <span>BACK TO CLIENT DIRECTORY</span>
          </Link>
          <div className="mt-2 flex items-center gap-3">
            <h1 className="font-serif text-3xl font-normal text-[#162043]">
              {clientName}
            </h1>
            <span className="rounded-md bg-[#f3e8ff] px-2.5 py-0.5 text-[10px] font-bold text-[#7e22ce]">
              {category}
            </span>
          </div>
          <p className="mt-1 text-xs text-[#635e54]">
            {contactPerson} • Client since {createdDate}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 rounded-xl bg-white border border-[#e7ded2] px-5 py-2.5 text-xs font-bold tracking-wider text-[#162043] transition-colors hover:bg-[#f0eded]">
            <Edit3 className="h-4 w-4" />
            <span>EDIT PROFILE</span>
          </button>
          <button
            onClick={() => setIsInvoiceModalOpen(true)}
            className="flex items-center gap-2 rounded-xl bg-[#162043] px-5 py-2.5 text-xs font-bold tracking-wider text-white shadow-sm transition-all hover:bg-[#2c365a]"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" />
            <span>CREATE INVOICE</span>
          </button>
        </div>
      </div>

      {/* 2. Main Content Grid */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Column: Client Details Sidebar */}
        <div className="lg:col-span-4 space-y-6">
          <div className="rounded-2xl border border-[#e7ded2] bg-white p-6 shadow-xs space-y-6">
            {/* Avatar & Status */}
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#162043] font-serif text-2xl text-white">
                {clientName.charAt(0)}
              </div>
              <div>
                <h2 className="font-serif text-lg text-[#162043]">{clientName}</h2>
                <p className="text-xs text-[#635e54]">{contactPerson}</p>
                <span className="mt-1 inline-block rounded-md bg-emerald-100 px-2 py-0.5 text-[9px] font-bold tracking-wider text-emerald-800 uppercase">
                  ACCOUNT ACTIVE
                </span>
              </div>
            </div>

            <hr className="border-[#e7ded2]/60" />

            {/* Info Fields */}
            <div className="space-y-4 text-xs">
              <div>
                <span className="block text-[9px] font-bold tracking-widest text-[#635e54] uppercase">
                  EMAIL ADDRESS
                </span>
                <span className="mt-0.5 block font-medium text-[#1b1c1c]">
                  {client.email || "N/A"}
                </span>
              </div>

              <div>
                <span className="block text-[9px] font-bold tracking-widest text-[#635e54] uppercase">
                  PHONE NUMBER
                </span>
                <span className="mt-0.5 block font-medium text-[#1b1c1c]">
                  {client.phone || "N/A"}
                </span>
              </div>

              <div>
                <span className="block text-[9px] font-bold tracking-widest text-[#635e54] uppercase">
                  BILLING ADDRESS
                </span>
                <span className="mt-0.5 block font-medium text-[#1b1c1c] leading-relaxed">
                  {client.address || "450 Sutter St, Suite 1200, San Francisco, CA 94108"}
                </span>
              </div>

              <div>
                <span className="block text-[9px] font-bold tracking-widest text-[#635e54] uppercase">
                  TAX ID / VAT
                </span>
                <span className="mt-0.5 block font-medium text-[#1b1c1c]">
                  {client.tax_id || client.vat_number || "US-92831029"}
                </span>
              </div>
            </div>

            {/* LTV & Outstanding Card */}
            <div className="rounded-xl bg-[#f8f6f4] p-5 border border-[#e7ded2]/60 space-y-4">
              <div>
                <span className="block text-[9px] font-bold tracking-widest text-[#635e54] uppercase">
                  LIFETIME VALUE (LTV)
                </span>
                <span className="font-serif text-2xl text-[#162043]">
                  ₦
                  {lifetimeValue.toLocaleString("en-US", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </span>
              </div>

              <div className="flex items-center justify-between border-t border-[#e7ded2]/60 pt-3">
                <span className="text-xs font-medium text-[#635e54]">
                  Outstanding:
                </span>
                <span className="text-xs font-bold text-[#c2410c]">
                  ₦
                  {outstandingValue.toLocaleString("en-US", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Analytics & Tabs */}
        <div className="lg:col-span-8 space-y-6">
          {/* Tabs Bar */}
          <div className="inline-flex rounded-xl border border-[#e7ded2] bg-[#f0eded]/60 p-1">
            <button
              onClick={() => setActiveTab("analytics")}
              className={`rounded-lg px-5 py-2 text-xs font-bold transition-all ${
                activeTab === "analytics"
                  ? "bg-white text-[#162043] shadow-xs"
                  : "text-[#635e54] hover:text-[#162043]"
              }`}
            >
              Partner Analytics
            </button>
            <button
              onClick={() => setActiveTab("invoices")}
              className={`rounded-lg px-5 py-2 text-xs font-bold transition-all ${
                activeTab === "invoices"
                  ? "bg-white text-[#162043] shadow-xs"
                  : "text-[#635e54] hover:text-[#162043]"
              }`}
            >
              Issued Invoices ({invoices.length})
            </button>
            <button
              onClick={() => setActiveTab("payments")}
              className={`rounded-lg px-5 py-2 text-xs font-bold transition-all ${
                activeTab === "payments"
                  ? "bg-white text-[#162043] shadow-xs"
                  : "text-[#635e54] hover:text-[#162043]"
              }`}
            >
              Payment History ({paidInvoices.length})
            </button>
          </div>

          {/* TAB 1: Partner Analytics */}
          {activeTab === "analytics" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-[#e7ded2] bg-white p-5 shadow-xs">
                  <span className="text-[9px] font-bold tracking-widest text-[#635e54] uppercase">
                    AVG MARGIN
                  </span>
                  <div className="mt-3 font-serif text-2xl text-[#162043]">
                    32.4%
                  </div>
                </div>

                <div className="rounded-2xl border border-[#e7ded2] bg-white p-5 shadow-xs">
                  <span className="text-[9px] font-bold tracking-widest text-[#635e54] uppercase">
                    CHURN RISK
                  </span>
                  <div className="mt-3 font-serif text-2xl text-emerald-700">
                    Low
                  </div>
                </div>

                <div className="rounded-2xl border border-[#e7ded2] bg-white p-5 shadow-xs">
                  <span className="text-[9px] font-bold tracking-widest text-[#635e54] uppercase">
                    ACTIVE PROJECTS
                  </span>
                  <div className="mt-3 font-serif text-2xl text-[#162043]">
                    {client.active_projects || 4}
                  </div>
                </div>
              </div>

              {/* Chart Placeholder / Container */}
              <div className="rounded-2xl border border-[#e7ded2] bg-white p-6 shadow-xs min-h-[300px] flex flex-col justify-between">
                <h3 className="font-serif text-xl text-[#162043]">
                  Billing History Trajectory
                </h3>

                <div className="flex items-end justify-between pt-16 px-4 border-b border-[#e7ded2]/60 pb-2 text-[11px] text-[#635e54]">
                  <span>Jan</span>
                  <span>Feb</span>
                  <span>Mar</span>
                  <span>Apr</span>
                  <span>May</span>
                  <span>Jun</span>
                  <span className="font-bold text-[#162043]">Jul</span>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Issued Invoices */}
          {activeTab === "invoices" && (
            <div className="rounded-2xl border border-[#e7ded2] bg-white p-6 shadow-xs overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#e7ded2] text-[10px] font-bold tracking-widest text-[#635e54] uppercase">
                    <th className="py-3 px-4">INVOICE ID</th>
                    <th className="py-3 px-4">DATE ISSUED</th>
                    <th className="py-3 px-4">AMOUNT</th>
                    <th className="py-3 px-4">STATUS</th>
                    <th className="py-3 px-4 text-right">ACTION</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e7ded2]/50">
                  {invoices.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-stone-500">
                        No invoices generated for this client yet.
                      </td>
                    </tr>
                  ) : (
                    invoices.map((inv) => (
                      <tr key={inv.id}>
                        <td className="py-4 px-4 font-mono font-medium text-[#162043]">
                          {inv.invoice_number || inv.id}
                        </td>
                        <td className="py-4 px-4 text-[#635e54]">
                          {new Date(inv.created_at || inv.date_issued).toLocaleDateString()}
                        </td>
                        <td className="py-4 px-4 font-bold text-[#162043]">
                          ₦{Number(inv.amount || inv.total || 0).toFixed(2)}
                        </td>
                        <td className="py-4 px-4">
                          <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">
                            {String(inv.status).toUpperCase()}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-right">
                          <Link
                            href={`/invoices/${inv.id}`}
                            className="text-[#162043] hover:underline"
                          >
                            <Eye className="h-4 w-4 inline" />
                          </Link>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* TAB 3: Payment History */}
          {activeTab === "payments" && (
            <div className="rounded-2xl border border-[#e7ded2] bg-white p-6 shadow-xs">
              <p className="text-xs text-[#635e54] mb-4">
                Completed transactions and settled invoices.
              </p>
              {paidInvoices.length === 0 ? (
                <div className="py-8 text-center text-xs text-stone-500">
                  No payment history recorded.
                </div>
              ) : (
                <div className="space-y-3">
                  {paidInvoices.map((inv) => (
                    <div
                      key={inv.id}
                      className="flex items-center justify-between rounded-xl bg-[#f8f6f4] p-4 border border-[#e7ded2]/60"
                    >
                      <div className="flex items-center gap-3">
                        <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                        <div>
                          <div className="font-bold text-xs text-[#162043]">
                            Payment received for {inv.invoice_number || inv.id}
                          </div>
                          <div className="text-[10px] text-[#635e54]">
                            Settled on {new Date(inv.created_at).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                      <span className="font-bold text-xs text-[#162043]">
                        +₦{Number(inv.amount || inv.total || 0).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Invoice Creation Modal */}
      <CreateInvoiceModal
        isOpen={isInvoiceModalOpen}
        onClose={() => setIsInvoiceModalOpen(false)}
        clients={[client]}
        onInvoiceCreated={() => fetchClientDetails()}
      />
    </div>
  )
}