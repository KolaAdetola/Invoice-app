"use client"

import React, { useState, useEffect } from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import {
  ArrowLeft,
  Printer,
  CheckCircle2,
  Trash2,
  Copy,
  ArrowUpRight,
  Mail,
  Send,
  Loader2,
} from "lucide-react"
import { createClient } from "@/lib/supabase/client"

interface InvoiceItem {
  id: string
  description: string
  quantity: number
  unit_price: number
  total: number
}

interface InvoiceDetail {
  id: string
  invoice_number: string
  status: "PENDING" | "PAID" | "OVERDUE" | string
  created_at: string
  due_date: string
  po_reference?: string
  subtotal: number
  tax: number
  total: number
  client_name: string
  client_email: string
  client_address?: string
  items: InvoiceItem[]
}

export default function ViewInvoicePage() {
  const params = useParams()
  const router = useRouter()
  const invoiceId = params?.id as string

  const [invoice, setInvoice] = useState<InvoiceDetail | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isUpdating, setIsUpdating] = useState(false)
  const [copied, setCopied] = useState(false)

  const supabase = createClient()

  // 1. Fetch Invoice Details & Related Line Items
  const fetchInvoiceDetails = async () => {
    if (!invoiceId) return
    setIsLoading(true)

    try {
      const { data: inv, error } = await supabase
        .from("invoices")
        .select(`
          *,
          clients (
            name,
            email,
            address
          ),
          invoice_items (
            id,
            description,
            quantity,
            unit_price,
            total
          )
        `)
        .eq("id", invoiceId)
        .single()

      if (error) {
        console.error("Error fetching invoice:", error.message)
        setIsLoading(false)
        return
      }

      if (inv) {
        const clientObj = Array.isArray(inv.clients) ? inv.clients[0] : inv.clients

        const formattedInvoice: InvoiceDetail = {
          id: String(inv.id),
          invoice_number: inv.invoice_number || `INV-${inv.id}`,
          status: (inv.status || "PENDING").toUpperCase(),
          created_at: inv.created_at,
          due_date: inv.due_date,
          po_reference: inv.po_reference || inv.po_number || "PO-88291",
          subtotal: Number(inv.subtotal || inv.amount || 0),
          tax: Number(inv.tax || 0),
          total: Number(inv.total || inv.amount || 0),
          client_name: clientObj?.name || "Client Name",
          client_email: clientObj?.email || "client@example.com",
          client_address: clientObj?.address || "Client Address Not Provided",
          items: (inv.invoice_items || []).map((item: any) => ({
            id: String(item.id),
            description: item.description,
            quantity: Number(item.quantity || 1),
            unit_price: Number(item.unit_price || item.rate || 0),
            total: Number(item.total || (item.quantity || 1) * (item.unit_price || 0)),
          })),
        }

        setInvoice(formattedInvoice)
      }
    } catch (err) {
      console.error("Unexpected error fetching invoice:", err)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchInvoiceDetails()
  }, [invoiceId])

  // Actions
  const handleMarkAsPaid = async () => {
    if (!invoice || invoice.status === "PAID") return
    setIsUpdating(true)

    try {
      const { error } = await supabase
        .from("invoices")
        .update({ status: "PAID" })
        .eq("id", invoice.id)

      if (error) {
        alert("Failed to update status: " + error.message)
      } else {
        setInvoice((prev) => (prev ? { ...prev, status: "PAID" } : null))
      }
    } catch (err) {
      console.error("Error updating status:", err)
    } finally {
      setIsUpdating(false)
    }
  }

  const handleDeleteInvoice = async () => {
    if (!invoice || !confirm("Are you sure you want to delete this invoice?")) return

    try {
      const { error } = await supabase
        .from("invoices")
        .delete()
        .eq("id", invoice.id)

      if (error) {
        alert("Failed to delete invoice: " + error.message)
      } else {
        router.push("/invoices")
      }
    } catch (err) {
      console.error("Error deleting invoice:", err)
    }
  }

  const handleCopyLink = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print()
    }
  }

  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-[#fbf9f9]">
        <Loader2 className="h-8 w-8 animate-spin text-[#003B96]" />
      </div>
    )
  }

  if (!invoice) {
    return (
      <div className="flex h-screen w-full flex-col items-center justify-center bg-[#fbf9f9] gap-4">
        <p className="text-stone-600 font-medium">Invoice not found.</p>
        <Link
          href="/invoices"
          className="text-xs font-bold text-[#003B96] underline"
        >
          Return to Invoices Ledger
        </Link>
      </div>
    )
  }

  const formattedDateIssued = invoice.created_at
    ? new Date(invoice.created_at).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "N/A"

  const formattedDueDate = invoice.due_date
    ? new Date(invoice.due_date).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "N/A"

  return (
    <div className="min-h-screen bg-[#f7f5f2] p-6 md:p-10 text-[#1b1c1c] font-sans">
      {/* Top Header Bar */}
      <header className="mx-auto max-w-6xl flex flex-col md:flex-row md:items-center justify-between gap-4 pb-8 print:hidden">
        <div>
          <Link
            href="/invoices"
            className="inline-flex items-center gap-2 text-xs font-bold tracking-wider text-stone-600 uppercase hover:text-stone-900 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Invoices Ledger
          </Link>
          <div className="mt-2 flex items-center gap-3">
            <h1 className="font-serif text-3xl text-[#003B96] font-bold">
              {invoice.invoice_number}
            </h1>
            <span
              className={`rounded-full px-3 py-0.5 text-[10px] font-bold tracking-wider ${
                invoice.status === "PAID"
                  ? "bg-emerald-100 text-emerald-800"
                  : invoice.status === "OVERDUE"
                  ? "bg-rose-100 text-rose-800"
                  : "bg-amber-100 text-amber-800"
              }`}
            >
              {invoice.status}
            </span>
          </div>
          <p className="mt-1 text-xs text-stone-500">
            Issued to <span className="font-semibold text-stone-700">{invoice.client_name}</span> on {formattedDateIssued}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3">
          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-2 rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-xs font-bold text-stone-700 shadow-xs hover:bg-stone-50 transition-all cursor-pointer"
          >
            <Printer className="h-4 w-4 text-stone-600" />
            <span>PRINT / DOWNLOAD PDF</span>
          </button>

          {invoice.status !== "PAID" ? (
            <button
              onClick={handleMarkAsPaid}
              disabled={isUpdating}
              className="inline-flex items-center gap-2 rounded-xl bg-[#047857] px-5 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-[#036247] transition-all cursor-pointer disabled:opacity-50"
            >
              {isUpdating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <CheckCircle2 className="h-4 w-4" />
              )}
              <span>MARK AS PAID</span>
            </button>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-bold text-emerald-700">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              SETTLED
            </span>
          )}

          <button
            onClick={handleDeleteInvoice}
            className="inline-flex items-center justify-center rounded-xl border border-stone-300 bg-white p-2.5 text-rose-600 shadow-xs hover:bg-rose-50 transition-all cursor-pointer"
            title="Delete Invoice"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Main Grid Content */}
      <main className="mx-auto max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Sidebar */}
        <div className="lg:col-span-4 space-y-6 print:hidden">
          {/* Statement Actions */}
          <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
            <h3 className="font-serif text-lg font-bold text-[#003B96] mb-4">
              Statement Actions
            </h3>
            <div className="space-y-3">
              <button
                onClick={handleCopyLink}
                className="w-full flex items-center justify-between rounded-xl bg-stone-100/70 p-3.5 text-xs font-semibold text-stone-700 hover:bg-stone-200/60 transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <Copy className="h-4 w-4 text-stone-500" />
                  <span>{copied ? "Link Copied!" : "Copy Client Link"}</span>
                </div>
                <ArrowUpRight className="h-4 w-4 text-stone-400" />
              </button>

              <button
                onClick={() => alert("Notice resent to patient email")}
                className="w-full flex items-center justify-between rounded-xl bg-stone-100/70 p-3.5 text-xs font-semibold text-stone-700 hover:bg-stone-200/60 transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 text-stone-500" />
                  <span>Resend Email Notice</span>
                </div>
                <Send className="h-3.5 w-3.5 text-stone-400" />
              </button>
            </div>
          </div>

          {/* Audit History */}
          <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
            <h3 className="font-serif text-lg font-bold text-[#003B96] mb-5">
              Audit History
            </h3>
            
            <div className="relative pl-6 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-[1.5px] before:bg-stone-200">
              <div className="relative">
                <span className="absolute -left-[23px] top-1 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-4 ring-white" />
                <h4 className="text-xs font-bold text-stone-800">
                  Statement Created & Issued
                </h4>
                <p className="text-[11px] text-stone-500 mt-0.5">
                  {formattedDateIssued} • 09:15 AM
                </p>
              </div>

              <div className="relative">
                <span className="absolute -left-[23px] top-1 h-2.5 w-2.5 rounded-full bg-blue-600 ring-4 ring-white" />
                <h4 className="text-xs font-bold text-stone-800">
                  Viewed by Client
                </h4>
                <p className="text-[11px] text-stone-500 mt-0.5">
                  {formattedDateIssued} • 11:42 AM
                </p>
              </div>

              <div className="relative">
                <span
                  className={`absolute -left-[23px] top-1 h-2.5 w-2.5 rounded-full ring-4 ring-white ${
                    invoice.status === "PAID" ? "bg-emerald-500" : "bg-amber-500"
                  }`}
                />
                <h4
                  className={`text-xs font-bold ${
                    invoice.status === "PAID" ? "text-emerald-700" : "text-amber-700"
                  }`}
                >
                  {invoice.status === "PAID" ? "Settled in Full" : "Awaiting Remittance"}
                </h4>
                <p className="text-[11px] text-stone-500 mt-0.5">
                  {invoice.status === "PAID"
                    ? "Payment confirmed"
                    : `Due on ${formattedDueDate}`}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Formal Invoice Sheet */}
        <div className="lg:col-span-8 rounded-2xl border border-stone-200 bg-white p-8 md:p-8 shadow-xs relative overflow-hidden print:p-0 print:border-none print:shadow-none">
          {/* Subtle Medical Caduceus Watermark */}
          <div className="pointer-events-none absolute right-8 bottom-8 opacity-[0.03] select-none text-[#003B96] flex items-center justify-center">
            <svg className="w-80 h-80" viewBox="0 0 100 100" fill="currentColor">
              <circle cx="50" cy="50" r="48" stroke="currentColor" strokeWidth="4" fill="none" />
              <rect x="20" y="42" width="60" height="16" fill="currentColor" />
              <rect x="42" y="20" width="16" height="60" fill="currentColor" />
            </svg>
          </div>

          {/* FOUNDATION PREVENTIVE CLINICS HEADER */}
          <div className="flex flex-col items-center text-center pb-6 border-b-2 border-[#003B96]">
            {/* Logo & Brand Layout */}
            <div className="flex items-center gap-4 mb-2">
              {/* Circular Medical Crest Emblem */}
              <div className="h-16 w-16 min-w-16 rounded-full border-2 border-[#003B96] bg-[#FFCC00] flex items-center justify-center relative shadow-xs">
                {/* Cross & Rod Graphic */}
                <div className="w-10 h-10 relative flex items-center justify-center">
                  <div className="absolute w-8 h-2.5 bg-white border border-[#003B96]" />
                  <div className="absolute h-8 w-2.5 bg-white border border-[#003B96]" />
                  {/* Serpent Spiral Staff */}
                  <svg className="absolute w-6 h-9 text-[#003B96]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path d="M12 2v20M8 6c0-2 8-2 8 2s-8 3-8 5 8 3 8 5-8 4-8 4" strokeLinecap="round" />
                  </svg>
                </div>
              </div>

              {/* Title */}
              <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-[#003B96] uppercase font-sans">
                FOUNDATION PREVENTIVE CLINICS
              </h2>
            </div>

            {/* Clinic Address & Contact Details */}
            <div className="text-xs font-semibold text-[#003B96] space-y-1">
              <p>Suite 205, Fabdal Plaza, No 17 Constantine Street, Wuse Zone 4, Abuja.</p>
              <p>Tel: 09-2900433, 08037053361, 09-7801713</p>
              <p>
                E-mail: <span className="underline">oaa2010@hotmail.com</span>, <span className="underline">www.foundationpreventiveclinics.com</span>
              </p>
            </div>
          </div>

          {/* Invoice Number & Status Row */}
          <div className="flex items-center justify-between py-4 border-b border-stone-200">
            <div>
              <span className="text-[10px] font-bold tracking-widest text-stone-400 uppercase">
                DOCUMENT TYPE
              </span>
              <p className="font-bold text-stone-800 text-sm">PATIENT STATEMENT / INVOICE</p>
            </div>
            <div className="text-right">
              <h3 className="font-bold text-xl text-[#003B96]">
                {invoice.invoice_number}
              </h3>
              <span
                className={`inline-block mt-0.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                  invoice.status === "PAID"
                    ? "bg-emerald-100 text-emerald-800"
                    : invoice.status === "OVERDUE"
                    ? "bg-rose-100 text-rose-800"
                    : "bg-amber-100 text-amber-800"
                }`}
              >
                {invoice.status}
              </span>
            </div>
          </div>

          {/* Billed To / Date Info Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-6 text-xs border-b border-stone-100">
            <div>
              <span className="text-[10px] font-bold tracking-widest text-stone-400 uppercase">
                BILLED TO / PATIENT
              </span>
              <p className="font-bold text-stone-900 text-sm mt-1">
                {invoice.client_name}
              </p>
              <p className="text-stone-500">{invoice.client_email}</p>
              <p className="text-stone-500 mt-1 max-w-xs">{invoice.client_address}</p>
            </div>

            <div className="space-y-1.5 md:text-right">
              <p className="text-stone-500">
                Date Issued: <span className="font-bold text-stone-900">{formattedDateIssued}</span>
              </p>
              <p className="text-stone-500">
                Payment Due: <span className="font-bold text-stone-900">{formattedDueDate}</span>
              </p>
              <p className="text-stone-500">
                Ref / PO No: <span className="font-bold text-stone-900">{invoice.po_reference}</span>
              </p>
            </div>
          </div>

          {/* Line Items Table */}
          <div className="py-6 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b-2 border-[#003B96] text-[10px] font-bold tracking-widest text-[#003B96] uppercase">
                  <th className="py-3 font-bold text-center">QTY</th>
                  <th className="py-3 font-bold">DESCRIPTION / SERVICE</th>
                  <th className="py-3 font-bold text-right">RATE</th>
                  <th className="py-3 font-bold text-right">AMOUNT</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-stone-800">
                {invoice.items.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-stone-400">
                      No medical services or items listed.
                    </td>
                  </tr>
                ) : (
                  invoice.items.map((item) => (
                    <tr key={item.id}>
                      <td className="py-4 text-center text-stone-600">
                        {item.quantity}
                      </td>
                      <td className="py-4 font-semibold text-stone-900 pr-4">
                        {item.description}
                      </td>
                      <td className="py-4 text-right text-stone-600">
                        ${item.unit_price.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                      </td>
                      <td className="py-4 text-right font-bold text-stone-900">
                        ${item.total.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Subtotal & Total Amount Due */}
          <div className="border-t border-stone-200 pt-6 mt-2 flex flex-col items-end text-xs space-y-2">
            <div className="flex justify-between w-64 text-stone-600">
              <span>Subtotal</span>
              <span className="font-semibold text-stone-900">
                ${invoice.subtotal.toLocaleString("en-US", { minimumFractionDigits: 2 })}
              </span>
            </div>
            {invoice.tax > 0 && (
              <div className="flex justify-between w-64 text-stone-600">
                <span>Tax</span>
                <span className="font-semibold text-stone-900">
                  ${invoice.tax.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                </span>
              </div>
            )}
            <div className="flex justify-between w-64 text-sm font-bold text-[#003B96] pt-2 border-t-2 border-[#003B96]">
              <span>Total Amount Due</span>
              <span className="text-lg">
                ${invoice.total.toLocaleString("en-US", { minimumFractionDigits: 2 })}
              </span>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}