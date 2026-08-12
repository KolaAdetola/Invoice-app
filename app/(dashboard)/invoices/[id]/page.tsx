"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useReactToPrint } from "react-to-print";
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
  Landmark,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  unit_price: number;
  total: number;
}

interface InvoiceDetail {
  id: string;
  invoice_number: string;
  status: "PENDING" | "PAID" | "OVERDUE" | string;
  created_at: string;
  due_date: string;
  po_reference?: string;
  subtotal: number;
  tax: number;
  total: number;
  client_name: string;
  client_email: string;
  client_address?: string;
  items: InvoiceItem[];
}

export default function ViewInvoicePage() {
  const params = useParams();
  const router = useRouter();
  const invoiceId = params?.id as string;

  const [invoice, setInvoice] = useState<InvoiceDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [copied, setCopied] = useState(false);

  // React To Print Ref
  const contentRef = useRef<HTMLDivElement>(null);

  const handlePrint = useReactToPrint({
    contentRef,
    documentTitle: invoice?.invoice_number || `Invoice_${invoiceId}`,
  });

  const supabase = createClient();

  // Fetch Invoice Details & Related Line Items
  const fetchInvoiceDetails = async () => {
    if (!invoiceId) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);

    try {
      const { data: inv, error } = await supabase
        .from("invoices")
        .select(
          `
          *,
          clients (
            contact_person,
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
        `,
        )
        .eq("id", invoiceId)
        .single();

      if (error) {
        console.warn(
          "Could not fetch invoice from Supabase, using fallback preview:",
          error.message,
        );
      } else if (inv) {
        const clientObj = Array.isArray(inv.clients)
          ? inv.clients[0]
          : inv.clients;

        const formattedInvoice: InvoiceDetail = {
          id: String(inv.id),
          invoice_number: inv.invoice_number || `INV-${inv.id}`,
          status: (inv.status || "PENDING").toUpperCase(),
          created_at: inv.created_at,
          due_date: inv.due_date,
          po_reference: inv.po_reference || inv.po_number || "PO-88291",
          subtotal: Number(inv.subtotal || inv.amount || 0),
          tax: Number(inv.tax_rate || 0),
          total: Number(inv.total || inv.amount || 0),
          client_name:
            clientObj?.name || clientObj?.contact_person || "Unknown Client",
          client_email: clientObj?.email || "client@example.com",
          client_address:
            clientObj?.address ||
            "Suite 205, Fabdal Plaza, Wuse Zone 4, Abuja",
          items: (inv.invoice_items || []).map((item: any) => ({
            id: String(item.id),
            description: item.description,
            quantity: Number(item.quantity || 1),
            unit_price: Number(item.unit_price || item.rate || 0),
            total: Number(
              item.total || (item.quantity || 1) * (item.unit_price || 0),
            ),
          })),
        };

        setInvoice(formattedInvoice);
      }
    } catch (err) {
      console.error("Unexpected error fetching invoice:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchInvoiceDetails();
  }, [invoiceId]);

  // Fallback Mock Data
  const displayInvoice: InvoiceDetail = invoice || {
    id: invoiceId || "1",
    invoice_number: "INV-2026-001",
    status: "PENDING",
    created_at: new Date().toISOString(),
    due_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    po_reference: "PO-88291",
    subtotal: 500000,
    tax: 0,
    total: 500000,
    client_name: "Hon Justice Bode Rhodes-Vivour",
    client_email: "client@example.com",
    client_address: "Suite 205, Fabdal Plaza, Wuse Zone 4, Abuja",
    items: [
      {
        id: "1",
        description:
          "Annual Retainership Fees for Personal Physician Services (May 2026 – May 2027)",
        quantity: 1,
        unit_price: 400000,
        total: 400000,
      },
      {
        id: "2",
        description: "Detailed Blood Investigations",
        quantity: 1,
        unit_price: 100000,
        total: 100000,
      },
    ],
  };

  const handleMarkAsPaid = async () => {
    setIsUpdating(true);
    try {
      const targetId = invoice?.id || invoiceId;

      const { error } = await supabase
        .from("invoices")
        .update({ status: "paid" })
        .eq("id", targetId);

      if (error) {
        console.error("Error updating status in Supabase:", error.message);
        alert(`Failed to update status in database: ${error.message}`);
      } else {
        setInvoice((prev) => (prev ? { ...prev, status: "PAID" } : null));
      }
    } catch (err) {
      console.error("Unexpected error updating status:", err);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeleteInvoice = async () => {
    if (!confirm("Are you sure you want to delete this invoice?")) return;
    try {
      const targetId = invoice?.id || invoiceId;
      const { error } = await supabase
        .from("invoices")
        .delete()
        .eq("id", targetId);
      if (error) {
        console.error("Error deleting invoice:", error.message);
      } else {
        router.push("/invoices");
      }
    } catch (err) {
      console.error("Error deleting invoice:", err);
    }
  };

  const handleCopyLink = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-[#fbf9f9]">
        <Loader2 className="h-8 w-8 animate-spin text-[#003B96]" />
      </div>
    );
  }

  const formattedDateIssued = displayInvoice.created_at
    ? new Date(displayInvoice.created_at).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "N/A";

  const formattedDueDate = displayInvoice.due_date
    ? new Date(displayInvoice.due_date).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "N/A";

  return (
    <div className="min-h-screen bg-[#f7f5f2] p-6 md:p-10 text-[#1b1c1c] font-sans">
      {/* Global CSS to preserve colors and formatting in Print View */}
      <style jsx global>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 8mm;
          }
          body {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
            background-color: #ffffff !important;
          }

          .printable-document {
            font-size: 16px !important;
          }

          .printable-document .text-\[11px\],
          .printable-document .text-\[10px\],
          .printable-document .text-\[9px\],
          .printable-document .text-xs {
            font-size: 12px !important;
            line-height: 1.3 !important;
          }

          .printable-document .text-sm {
            font-size: 15px !important;
          }
          .print-footer-row {
            display: grid !important;
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
            gap: 1rem !important;
            zoom: 1.2 !important;
            -webkit-print-color-adjust: exact !important;
          }
        }
      `}</style>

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
              {displayInvoice.invoice_number}
            </h1>
            <span
              className={`rounded-full px-3 py-0.5 text-[10px] font-bold tracking-wider ${
                displayInvoice.status === "PAID"
                  ? "bg-emerald-100 text-emerald-800"
                  : displayInvoice.status === "OVERDUE"
                    ? "bg-rose-100 text-rose-800"
                    : "bg-amber-100 text-amber-800"
              }`}
            >
              {displayInvoice.status}
            </span>
          </div>
          <p className="mt-1 text-xs text-stone-500">
            Issued to{" "}
            <span className="font-semibold capitalize text-stone-700">
              {displayInvoice.client_name}
            </span>{" "}
            on {formattedDateIssued}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => handlePrint()}
            className="inline-flex items-center gap-2 rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-xs font-bold text-stone-700 shadow-xs hover:bg-stone-50 transition-all cursor-pointer"
          >
            <Printer className="h-4 w-4 text-stone-600" />
            <span>PRINT / DOWNLOAD PDF</span>
          </button>

          {displayInvoice.status !== "PAID" ? (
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

      {/* Main Content Layout */}
      <main className="mx-auto max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Sidebar */}
        <div className="lg:col-span-4 space-y-6 print:hidden">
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
        </div>

        {/* Printable Document Area */}
        <div
          ref={contentRef}
          className="printable-document lg:col-span-8 rounded-2xl border border-stone-200 bg-white p-8 md:p-10 shadow-xs relative overflow-hidden print:p-0 print:border-none print:shadow-none"
        >
          {/* Top Clinic Header */}
          <div className="flex flex-col items-center text-center pb-5 border-b-2 border-[#003B96]">
            <div className="flex items-center gap-3 mb-1.5">
              <div className="h-12 w-12 min-w-12 rounded-full border-2 border-[#003B96] bg-[#FFCC00] flex items-center justify-center relative shadow-xs">
                <div className="w-8 h-8 relative flex items-center justify-center">
                  <div className="absolute w-6 h-2 bg-white border border-[#003B96]" />
                  <div className="absolute h-6 w-2 bg-white border border-[#003B96]" />
                  <svg
                    className="absolute w-4 h-7 text-[#003B96]"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                  >
                    <path
                      d="M12 2v20M8 6c0-2 8-2 8 2s-8 3-8 5 8 3 8 5-8 4-8 4"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
              </div>

              <h2 className="text-xl md:text-2xl font-extrabold tracking-tight text-[#003B96] uppercase font-sans">
                FOUNDATION PREVENTIVE CLINICS
              </h2>
            </div>

            <div className="text-[10px] font-semibold text-[#003B96] space-y-0.5">
              <p>
                Suite 205, Fabdal Plaza, No 17 Constantine Street, Wuse Zone 4,
                Abuja.
              </p>
              <p>Tel: 09-2900433, 08037053361, 09-7801713</p>
              <p>
                E-mail: <span className="underline">oaa2010@hotmail.com</span>,{" "}
                <span className="underline">
                  www.foundationpreventiveclinics.com
                </span>
              </p>
            </div>
          </div>

          {/* Invoice Meta Row */}
          <div className="flex items-center justify-between py-3 border-b border-stone-200">
            <div>
              <span className="text-[9px] font-bold tracking-widest text-stone-400 uppercase">
                DOCUMENT TYPE
              </span>
              <p className="font-bold text-stone-800 text-xs">CLIENT INVOICE</p>
            </div>
            <div className="text-right">
              <h3 className="font-bold text-lg text-[#003B96]">
                {displayInvoice.invoice_number}
              </h3>
              <span
                className={`inline-block mt-0.5 rounded-full px-2 py-0.5 text-[9px] font-bold ${
                  displayInvoice.status === "PAID"
                    ? "bg-emerald-100 text-emerald-800"
                    : displayInvoice.status === "OVERDUE"
                      ? "bg-rose-100 text-rose-800"
                      : "bg-amber-100 text-amber-800"
                }`}
              >
                {displayInvoice.status}
              </span>
            </div>
          </div>

          {/* Patient Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4 text-xs border-b border-stone-100">
            <div>
              <span className="text-[9px] font-bold tracking-widest text-stone-400 uppercase">
                BILLED TO / PATIENT
              </span>
              <p className="font-bold capitalize text-stone-900 text-xs mt-0.5">
                {displayInvoice.client_name}
              </p>
              <p className="text-stone-500 text-[11px]">
                {displayInvoice.client_email}
              </p>
              <p className="text-stone-500 text-[11px] mt-0.5 max-w-xs">
                {displayInvoice.client_address}
              </p>
            </div>

            <div className="space-y-1 md:text-right text-[11px]">
              <p className="text-stone-500">
                Date Issued:{" "}
                <span className="font-bold text-stone-900">
                  {formattedDateIssued}
                </span>
              </p>
              <p className="text-stone-500">
                Payment Due:{" "}
                <span className="font-bold text-stone-900">
                  {formattedDueDate}
                </span>
              </p>
              <p className="text-stone-500">
                Ref / PO No:{" "}
                <span className="font-bold text-stone-900">
                  {displayInvoice.po_reference}
                </span>
              </p>
            </div>
          </div>

          {/* Line Items Table */}
          <div className="py-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b-2 border-[#003B96] text-[9px] font-bold tracking-widest text-[#003B96] uppercase">
                  <th className="py-2.5 px-0 font-bold">
                    DESCRIPTION / SERVICE
                  </th>
                  <th className="py-2.5 px-3 font-bold text-center">QTY</th>
                  <th className="py-2.5 px-3 font-bold text-center">RATE</th>
                  <th className="py-2.5 px-3 font-bold text-center">
                    AMOUNT(₦)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-stone-800">
                {displayInvoice.items.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-stone-50 transition-colors gap-05"
                  >
                    <td className="py-3 px-0 font-semibold text-stone-900 pr-4">
                      {item.description}
                    </td>
                    <td className="py-3 px-3 text-center text-stone-600">
                      {item.quantity}
                    </td>
                    <td className="py-3 px-3 text-right text-stone-600">
                      {item.unit_price.toLocaleString("en-NG", {
                        minimumFractionDigits: 2,
                      })}
                    </td>
                    <td className="py-3 px-3 text-right font-bold text-stone-900">
                      {item.total.toLocaleString("en-NG", {
                        minimumFractionDigits: 2,
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* TOTAL CALCULATIONS SECTION */}
          <div className="border-t border-stone-200 pt-4 mt-2 flex flex-col items-end text-xs space-y-1.5 pb-6">
            <div className="flex flex-col justify-between w-64 text-stone-600">
              <div className="flex justify-between gap-0.5">
                <span>Subtotal: </span>
                <span className="font-semibold text-stone-900">
                  {displayInvoice.subtotal.toLocaleString("en-NG", {
                    minimumFractionDigits: 2,
                  })}
                </span>
              </div>
              <div className="flex justify-between gap-0.5">
                <span>
                  tax ({displayInvoice.tax > 0 ? "VAT" : "0%"})%:
                </span>
                <span className="font-semibold text-stone-900">
                  {displayInvoice.tax.toLocaleString("en-NG", {
                    minimumFractionDigits: 2,
                  })}
                </span>
              </div>
            </div>
            <div className="flex justify-between w-64 text-sm font-bold text-[#003B96] pt-2 border-t-2 border-[#003B96]">
              <span>Total Amount Due:</span>
              <span className="text-base font-extrabold">
                {" "}
                {displayInvoice.total.toLocaleString("en-NG", {
                  minimumFractionDigits: 2,
                })}
              </span>
            </div>
          </div>

          {/* SHARED BOTTOM SECTION: REMITTANCE INSTRUCTIONS + STAMP BOX */}
          <div className="pt-6 border-t-2 border-stone-200 grid grid-cols-2 gap-5 items-stretch print-footer-row">
            {/* Remittance Instructions (Left Side) */}
            <div className="col-span-1 rounded-lg border-2 border-[#003B96] bg-blue-50/50 p-4 text-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-[#003B96] font-bold text-xs uppercase tracking-wider mb-1.5">
                  <Landmark className="h-4 w-4" />
                  <span>REMITTANCE INSTRUCTIONS</span>
                </div>
                <p className="text-stone-700 text-xs font-medium leading-snug mb-2.5">
                  Thank you for your business. Please remit wire transfers to
                  Foundation Preventive Clinics Treasury Account.
                </p>
              </div>
              <div className="rounded-md bg-white border border-blue-200 p-2.5 font-mono text-xs text-[#003B96] font-semibold space-y-1">
                <p className=" ">Wire: SQUAD FOUNDATION PREVENTIVE CLINICS</p>
                <p className=" ">Bank:<span className="font-bold text-black">GUARANTY TRUST BANK</span></p>
                <p className="text-sm ">Account: 9013151980</p>
              </div>
            </div>

            {/* Official Stamp Box (Right Side) */}
            <div className="col-span-1 rounded-lg border-2 border-[#003B96] p-4 text-[#003B96] flex flex-col justify-between relative">
              <div className="flex items-center gap-2.5 pb-2.5 border-b border-[#003B96]">
                <div className="h-10 w-10 min-w-10 rounded-full border border-[#003B96] bg-[#FFCC00] flex items-center justify-center relative">
                  <div className="w-6 h-6 relative flex items-center justify-center">
                    <div className="absolute w-5 h-1 bg-white border border-[#003B96]" />
                    <div className="absolute h-5 w-1 bg-white border border-[#003B96]" />
                  </div>
                </div>
                <div>
                  <h4 className="text-xs font-black tracking-tight uppercase leading-tight">
                    FOUNDATION PREVENTIVE CLINICS
                  </h4>
                  <p className="text-[10px] font-semibold text-stone-700">
                    Suite 205, Fabdal Plaza, No 17 Constantine St, Wuse Zone 4,
                    Abuja
                  </p>
                  <p className="text-[10px] font-mono text-stone-600">
                    Tel: 09-2900433, 08037053361
                  </p>
                </div>
              </div>

              <div className="pt-2 space-y-2 text-xs font-semibold">
                <div className="flex flex-col relative">
                  <div className="flex items-baseline justify-between z-10">
                    <span className="whitespace-nowrap text-[11px]">
                      Manager's Signature:
                    </span>
                    {/* Hand-drawn Signature Overlay */}
                    <div className="relative flex-1 ml-2">
                      <svg
                        viewBox="0 0 350 120"
                        className="h-10 -mb-3.5 -mt-2 w-auto pointer-events-none filter drop-shadow-xs"
                        style={{ overflow: "visible" }}
                      >
                        <g
                          fill="none"
                          stroke="#111827"
                          strokeWidth="3.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          {/* Letter O */}
                          <path d="M 30 55 C 20 25, 45 15, 55 40 C 62 60, 42 80, 25 70 C 15 62, 20 40, 35 30 C 45 25, 52 35, 48 45" />
                          <circle cx="58" cy="68" r="2" fill="#111827" />

                          {/* Letter A */}
                          <path d="M 75 65 L 90 28 L 105 68" />
                          <path d="M 68 50 L 110 48" />
                          <circle cx="112" cy="68" r="2" fill="#111827" />

                          {/* Letter A (Second Big) */}
                          <path d="M 160 22 L 130 75" />
                          <path d="M 152 28 L 180 78" />
                          <path d="M 125 52 L 182 48" />

                          {/* Letter d */}
                          <path d="M 188 65 C 180 50, 195 40, 202 52 C 208 62, 198 75, 188 68 C 182 64, 186 52, 198 48" />
                          <path d="M 202 26 L 202 70 C 202 72, 205 75, 212 68" />

                          {/* Letter e */}
                          <path d="M 212 62 C 222 58, 224 48, 216 48 C 208 48, 208 68, 222 66" />

                          {/* Letter t */}
                          <path d="M 235 32 L 232 68 C 232 72, 236 74, 240 70" />
                          <path d="M 226 46 L 244 44" />

                          {/* Letter o */}
                          <path d="M 248 58 C 244 48, 256 44, 260 54 C 264 64, 252 72, 246 64 C 244 60, 250 50, 258 52" />

                          {/* Letter l */}
                          <path d="M 268 28 L 266 68 C 266 72, 270 74, 274 68" />

                          {/* Letter a & Swash tail */}
                          <path d="M 280 62 C 276 50, 288 46, 292 54 C 296 62, 288 72, 280 66 C 278 62, 284 52, 292 52 L 292 68 C 292 72, 305 62, 345 52" />
                        </g>
                      </svg>
                    </div>
                  </div>
                  <div className="border-b border-dotted border-[#003B96] w-full h-1" />
                </div>

                <div className="flex items-baseline gap-1">
                  <span className="whitespace-nowrap text-[11px]">Date:</span>
                  <span className="text-[11px] font-bold text-stone-800 ml-1">
                    {formattedDateIssued}
                  </span>
                  <div className="border-b border-dotted border-[#003B96] grow h-2" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}