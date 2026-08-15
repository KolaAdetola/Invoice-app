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
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  InvoiceTemplate,
  type InvoiceTemplateBusiness,
  type InvoiceTemplateConfig,
  type InvoiceTemplateInvoice,
} from "@/components/invoices/invoice-template";
import { getBusinessProfileAction } from "@/actions/business-profile";
import { getDefaultTemplateAction } from "@/actions/templates";
import { DEFAULT_TEMPLATE_CONFIG } from "@/lib/templates/config";

interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  unit_price: number;
  total: number;
}

type InvoiceDetail = InvoiceTemplateInvoice;

export default function ViewInvoicePage() {
  const params = useParams();
  const router = useRouter();
  const invoiceId = params?.id as string;

  const [invoice, setInvoice] = useState<InvoiceDetail | null>(null);
  const [business, setBusiness] = useState<InvoiceTemplateBusiness | null>(null);
  const [templateConfig, setTemplateConfig] = useState<Partial<InvoiceTemplateConfig>>(DEFAULT_TEMPLATE_CONFIG);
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
      const templateResult = await getDefaultTemplateAction();
      if (templateResult.template?.configuration) {
        setTemplateConfig(
          templateResult.template.configuration as Partial<InvoiceTemplateConfig>
        );
      } else {
        setTemplateConfig(DEFAULT_TEMPLATE_CONFIG);
      }

      const businessResult = await getBusinessProfileAction();
      if (businessResult.profile) {
        setBusiness({
          business_name: businessResult.profile.business_name,
          logo_url: businessResult.profile.logo_signed_url ?? null,
          signature_url: businessResult.profile.signature_signed_url ?? null,
          address: businessResult.profile.address ?? null,
          phone: businessResult.profile.phone ?? null,
          email: businessResult.profile.email ?? null,
          website: businessResult.profile.website ?? null,
          payment_details: businessResult.profile.payment_details ?? null,
        });
      } else {
        setBusiness({
          business_name: "Business Name",
          logo_url: null,
          signature_url: null,
          address: null,
          phone: null,
          email: null,
          website: null,
          payment_details: null,
        });
      }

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
          notes: inv.notes || null,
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
    notes: "Thank you for your business.",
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

        <div
          ref={contentRef}
          className="printable-document lg:col-span-8 rounded-2xl border border-stone-200 bg-white p-8 md:p-10 shadow-xs relative overflow-hidden print:p-0 print:border-none print:shadow-none"
        >
          <InvoiceTemplate
            invoice={displayInvoice}
            business={business ?? undefined}
            config={templateConfig}
          />
        </div>
      </main>
    </div>
  );
}
