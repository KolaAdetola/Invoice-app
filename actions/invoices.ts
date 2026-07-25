"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { invoiceSchema, type InvoiceInput } from "@/lib/validations/invoice";
import { Invoice } from "@/types/database";

export async function getInvoices(): Promise<Invoice[]> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return [];

  const { data, error } = await supabase
    .from("invoices")
    .select(`
      *,
      clients (*),
      invoice_items (*)
    `)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching invoices:", error.message);
    return [];
  }

  return data as Invoice[];
}

export async function createInvoiceAction(input: InvoiceInput) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Unauthorized" };
  }

  const validation = invoiceSchema.safeParse(input);
  if (!validation.success) {
    return { error: "Validation failed" };
  }

  const { items, ...invoiceData } = validation.data;

  // Calculate Subtotal & Total
  const subtotal = items.reduce(
    (sum, item) => sum + item.quantity * item.unit_price,
    0
  );
  const taxAmount = (subtotal * invoiceData.tax_rate) / 100;
  const total = subtotal + taxAmount;

  // 1. Insert Invoice
  const { data: invoice, error: invoiceError } = await supabase
    .from("invoices")
    .insert({
      user_id: user.id,
      client_id: invoiceData.client_id,
      invoice_number: invoiceData.invoice_number,
      issue_date: invoiceData.issue_date,
      due_date: invoiceData.due_date,
      status: invoiceData.status,
      tax_rate: invoiceData.tax_rate,
      subtotal,
      total,
      notes: invoiceData.notes || null,
    })
    .select()
    .single();

  if (invoiceError || !invoice) {
    return { error: invoiceError?.message || "Failed to create invoice" };
  }

  // 2. Insert Invoice Line Items
  const lineItems = items.map((item) => ({
    invoice_id: invoice.id,
    description: item.description,
    quantity: item.quantity,
    unit_price: item.unit_price,
    total: item.quantity * item.unit_price,
  }));

  const { error: itemsError } = await supabase
    .from("invoice_items")
    .insert(lineItems);

  if (itemsError) {
    return { error: itemsError.message };
  }

  revalidatePath("/dashboard");
  return { success: true };
}