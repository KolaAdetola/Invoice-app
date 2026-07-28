"use client";

import React, { useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { X, Plus, Trash2, Loader2, FilePlus } from "lucide-react";

import { invoiceSchema, type InvoiceInput } from "@/lib/validations/invoice";
import { createInvoiceAction } from "@/actions/invoices";
import { Client } from "@/types/database";

interface CreateInvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  clients: Client[];
  onInvoiceCreated: () => void;
}

export function CreateInvoiceModal({
  isOpen,
  onClose,
  clients,
  onInvoiceCreated,
}: CreateInvoiceModalProps) {
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<InvoiceInput>({
    resolver: zodResolver(invoiceSchema),
    defaultValues: {
      client_id: "",
      invoice_number: `INV-${Math.floor(1000 + Math.random() * 9000)}`,
      issue_date: new Date().toISOString().split("T")[0],
      due_date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      status: "pending",
      tax_rate: 10,
      notes: "Thank you for your business!",
      items: [{ description: "Design & Development Services", quantity: 1, unit_price: 1500 }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "items",
  });

  const watchedItems = watch("items") || [];
  const watchedTaxRate = watch("tax_rate") || 0;

  const subtotal = watchedItems.reduce(
    (sum, item) => sum + (Number(item?.quantity) || 0) * (Number(item?.unit_price) || 0),
    0
  );
  const tax = (subtotal * Number(watchedTaxRate)) / 100;
  const total = subtotal + tax;

  if (!isOpen) return null;

  async function onSubmit(data: InvoiceInput) {
    setServerError(null);
    const res = await createInvoiceAction(data);

    if (res?.error) {
      setServerError(res.error);
      return;
    }

    reset();
    onInvoiceCreated();
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="w-full max-w-3xl my-8 rounded-2xl bg-white border border-[#D8D2C9] shadow-2xl p-6 sm:p-8">
        <div className="flex items-center justify-between border-b pb-4 mb-6">
          <div className="flex items-center gap-2">
            <FilePlus className="w-5 h-5 text-[#162043]" />
            <h2 className="text-xl font-serif text-[#162043]">Create New Invoice</h2>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-gray-400 hover:text-gray-700">
            <X className="w-5 h-5" />
          </button>
        </div>

        {serverError && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-600">
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Header Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-[11px] font-semibold uppercase text-gray-600 mb-1">
                Client
              </label>
              <select
                {...register("client_id")}
                className="w-full rounded-xl bg-[#f5f3f3] border border-[#e3e2e2] px-3 py-2 text-xs focus:border-[#162043] focus:bg-white focus:outline-none"
              >
                <option value="">Select a client...</option>
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.contact_person} 
                  </option>
                ))}
              </select>
              {errors.client_id && (
                <p className="mt-1 text-xs text-red-500">{errors.client_id.message}</p>
              )}
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase text-gray-600 mb-1">
                Invoice Number
              </label>
              <input
                {...register("invoice_number")}
                type="text"
                className="w-full rounded-xl bg-[#f5f3f3] border border-[#e3e2e2] px-3 py-2 text-xs focus:border-[#162043] focus:bg-white focus:outline-none font-mono"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase text-gray-600 mb-1">
                Status
              </label>
              <select
                {...register("status")}
                className="w-full rounded-xl bg-[#f5f3f3] border border-[#e3e2e2] px-3 py-2 text-xs focus:border-[#162043] focus:bg-white focus:outline-none"
              >
                <option value="draft">Draft</option>
                <option value="pending">Pending</option>
                <option value="paid">Paid</option>
              </select>
            </div>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-semibold uppercase text-gray-600 mb-1">
                Issue Date
              </label>
              <input
                {...register("issue_date")}
                type="date"
                className="w-full rounded-xl bg-[#f5f3f3] border border-[#e3e2e2] px-3 py-2 text-xs focus:border-[#162043] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase text-gray-600 mb-1">
                Due Date
              </label>
              <input
                {...register("due_date")}
                type="date"
                className="w-full rounded-xl bg-[#f5f3f3] border border-[#e3e2e2] px-3 py-2 text-xs focus:border-[#162043] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {/* Line Items */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-[11px] font-semibold uppercase text-gray-600">
                Invoice Line Items
              </label>
              <button
                type="button"
                onClick={() => append({ description: "", quantity: 1, unit_price: 0 })}
                className="text-xs text-[#162043] hover:underline flex items-center gap-1 font-medium"
              >
                <Plus className="w-3.5 h-3.5" /> Add Item
              </button>
            </div>

            <div className="space-y-3">
              {fields.map((field, index) => (
                <div key={field.id} className="flex gap-2 items-center">
                  <input
                    {...register(`items.${index}.description` as const)}
                    placeholder="Item description..."
                    className="flex-1 rounded-xl bg-[#f5f3f3] border border-[#e3e2e2] px-3 py-2 text-xs focus:border-[#162043] focus:bg-white focus:outline-none"
                  />
                  <input
                    {...register(`items.${index}.quantity` as const, { valueAsNumber: true })}
                    type="number"
                    min="1"
                    placeholder="Qty"
                    className="w-20 rounded-xl bg-[#f5f3f3] border border-[#e3e2e2] px-3 py-2 text-xs text-center focus:border-[#162043] focus:bg-white focus:outline-none"
                  />
                  <input
                    {...register(`items.${index}.unit_price` as const, { valueAsNumber: true })}
                    type="number"
                    step="0.01"
                    placeholder="Price"
                    className="w-28 rounded-xl bg-[#f5f3f3] border border-[#e3e2e2] px-3 py-2 text-xs text-right focus:border-[#162043] focus:bg-white focus:outline-none"
                  />
                  {fields.length > 1 && (
                    <button
                      type="button"
                      onClick={() => remove(index)}
                      className="p-2 text-gray-400 hover:text-red-500"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Summary Calculation */}
          <div className="border-t pt-4 flex flex-col items-end space-y-1 text-xs">
            <div className="flex justify-between w-64 text-gray-600">
              <span>Subtotal:</span>
              <span className="font-mono">${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center w-64 text-gray-600">
              <span>Tax Rate (%):</span>
              <input
                {...register("tax_rate", { valueAsNumber: true })}
                type="number"
                className="w-16 rounded-md bg-[#f5f3f3] border px-2 py-0.5 text-xs text-right font-mono"
              />
            </div>
            <div className="flex justify-between w-64 font-serif text-sm font-semibold text-[#162043] pt-2 border-t">
              <span>Total Balance:</span>
              <span className="font-mono">${total.toFixed(2)}</span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 rounded-xl text-xs font-semibold bg-[#162043] text-white hover:bg-[#2c365a] flex items-center gap-2"
            >
              {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Generate Invoice
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}