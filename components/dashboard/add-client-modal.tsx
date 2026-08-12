"use client";

import React, { useState } from "react";
import { X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

interface AddClientModalProps {
  isOpen: boolean;
  onClose: () => void;
  onClientCreated?: (newClient?: any) => void;
}

export function AddClientModal({
  isOpen,
  onClose,
  onClientCreated,
}: AddClientModalProps) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    contactPerson: "",
    badge: "NEW",
    email: "",
    phone: "",
    address: "",
    taxId: "",
  });

  if (!isOpen) return null;

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const supabase = createClient();
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        alert("Authenticated user not found. Please log in again.");
        return;
      }

      // Insert directly using contact_person as the client name
      const { data, error } = await supabase
        .from("clients")
        .insert([
          {
            user_id: user.id,
            contact_person: formData.contactPerson,
            badge: formData.badge,
            email: formData.email,
            phone: formData.phone,
            address: formData.address,
            tax_id: formData.taxId,
            client_since: new Date().toLocaleDateString("en-US", {
              month: "long",
              year: "numeric",
            }),
          },
        ])
        .select()
        .single();

      if (error) {
        console.error("Error creating client:", error.message);
        alert(`Failed to save client: ${error.message}`);
      } else {
        if (onClientCreated) onClientCreated(data);
        onClose();
        setFormData({
          contactPerson: "",
          badge: "NEW",
          email: "",
          phone: "",
          address: "",
          taxId: "",
        });
      }
    } catch (err) {
      console.error("Unexpected error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
      <div className="relative w-full max-w-xl rounded-3xl bg-white p-8 shadow-2xl transition-all">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute right-6 top-6 text-stone-400 hover:text-stone-600 transition-colors cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Header */}
        <div className="mb-6">
          <h2 className="font-serif text-3xl text-[#162043]">
            Onboard New Client
          </h2>
          <p className="mt-1 text-xs text-[#635e54]">
            Register a new client profile in your account directory.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* CLIENT NAME / CONTACT PERSON */}
          <div>
            <label className="block text-[10px] font-bold tracking-wider text-[#162043] uppercase mb-1.5">
              CLIENT NAME *
            </label>
            <input
              type="text"
              name="contactPerson"
              required
              value={formData.contactPerson}
              onChange={handleChange}
              placeholder="e.g. Julianne Vancouver"
              className="w-full rounded-xl border border-[#e7ded2] bg-[#f0eded]/50 px-4 py-3 text-xs font-medium text-[#1b1c1c] outline-none transition-all focus:border-[#162043] focus:bg-white"
            />
          </div>

          {/* Account Designation */}
          <div>
            <label className="block text-[10px] font-bold tracking-wider text-[#162043] uppercase mb-1.5">
              ACCOUNT DESIGNATION
            </label>
            <select
              name="badge"
              value={formData.badge}
              onChange={handleChange}
              className="w-full rounded-xl border border-[#e7ded2] bg-[#f0eded]/50 px-4 py-3 text-xs font-medium text-[#1b1c1c] outline-none transition-all focus:border-[#162043] focus:bg-white"
            >
              <option value="NEW">NEW</option>
              <option value="LOYAL">LOYAL</option>
              <option value="CORPORATE">CORPORATE</option>
              <option value="PREMIUM">PREMIUM</option>
              <option value="VIP">VIP</option>
            </select>
          </div>

          {/* Email & Phone */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-[10px] font-bold tracking-wider text-[#162043] uppercase mb-1.5">
                EMAIL ADDRESS *
              </label>
              <input
                type="email"
                name="email"
                // required
                value={formData.email}
                onChange={handleChange}
                placeholder="j.vancouver@arch.com"
                className="w-full rounded-xl border border-[#e7ded2] bg-[#f0eded]/50 px-4 py-3 text-xs font-medium text-[#1b1c1c] outline-none transition-all focus:border-[#162043] focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold tracking-wider text-[#162043] uppercase mb-1.5">
                PHONE NUMBER
              </label>
              <input
                type="text"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="+1 (415) 829-0122"
                className="w-full rounded-xl border border-[#e7ded2] bg-[#f0eded]/50 px-4 py-3 text-xs font-medium text-[#1b1c1c] outline-none transition-all focus:border-[#162043] focus:bg-white"
              />
            </div>
          </div>

          {/* Billing Address */}
          <div>
            <label className="block text-[10px] font-bold tracking-wider text-[#162043] uppercase mb-1.5">
              BILLING ADDRESS
            </label>
            <input
              type="text"
              name="address"
              value={formData.address}
              onChange={handleChange}
              placeholder="450 Sutter St, Suite 1200, San Francisco, CA"
              className="w-full rounded-xl border border-[#e7ded2] bg-[#f0eded]/50 px-4 py-3 text-xs font-medium text-[#1b1c1c] outline-none transition-all focus:border-[#162043] focus:bg-white"
            />
          </div>

          {/* Tax ID */}
          <div>
            <label className="block text-[10px] font-bold tracking-wider text-[#162043] uppercase mb-1.5">
              TAX REGISTRATION NUMBER / VAT ID
            </label>
            <input
              type="text"
              name="taxId"
              value={formData.taxId}
              onChange={handleChange}
              placeholder="US-92831029"
              className="w-full rounded-xl border border-[#e7ded2] bg-[#f0eded]/50 px-4 py-3 text-xs font-medium text-[#1b1c1c] outline-none transition-all focus:border-[#162043] focus:bg-white"
            />
          </div>

          {/* Submit */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#162043] py-4 text-xs font-bold tracking-wider text-white shadow-md transition-all hover:bg-[#2c365a] disabled:opacity-50 cursor-pointer"
            >
              {loading ? "SAVING..." : "SAVE CLIENT PROFILE"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}