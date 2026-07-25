"use client"

import React, { useState } from "react"
import { ChevronDown, Check } from "lucide-react"

export default function SettingsPage() {
  // Form State
  const [formData, setFormData] = useState({
    legalName: "Aurelius Premier Management",
    ein: "US-991029384",
    treasuryEmail: "treasury@aurelius.com",
    currency: "USD ($ - United States Dollar)",
    address: "740 Park Avenue, Suite 1800, New York, NY 10021",
    emailRemittance: true,
    smsEscalations: false,
  })

  const [saved, setSaved] = useState(false)

  const handleChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  return (
    <div className="min-h-screen bg-[#fbf9f9] text-[#1b1c1c] p-8 space-y-6 font-sans">
      {/* 1. Header Banner */}
      <section className="rounded-2xl border border-[#e7ded2] bg-white p-8 shadow-xs">
        <span className="text-[10px] font-bold tracking-widest text-[#635e54] uppercase">
          PORTAL PREFERENCES
        </span>
        <h1 className="mt-1 font-serif text-3xl font-normal text-[#162043]">
          Settings & Configuration
        </h1>
        <p className="mt-1 text-xs font-medium text-[#635e54]">
          Manage business credentials, payment remittance details, and security policies.
        </p>
      </section>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* 2. Business Entity Information Card */}
        <section className="rounded-2xl border border-[#e7ded2] bg-white p-8 shadow-xs space-y-6">
          <h2 className="font-serif text-xl font-normal text-[#162043]">
            Business Entity Information
          </h2>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* Entity Legal Name */}
            <div className="space-y-2">
              <label className="block text-[10px] font-bold tracking-widest text-[#635e54] uppercase">
                ENTITY LEGAL NAME
              </label>
              <input
                type="text"
                value={formData.legalName}
                onChange={(e) => handleChange("legalName", e.target.value)}
                className="w-full rounded-xl border border-[#e7ded2]/80 bg-[#f4f2f0]/60 px-4 py-3 text-xs font-bold text-[#162043] outline-none transition-all focus:border-[#162043] focus:bg-white"
              />
            </div>

            {/* EIN / Tax ID */}
            <div className="space-y-2">
              <label className="block text-[10px] font-bold tracking-widest text-[#635e54] uppercase">
                EIN / TAX IDENTIFICATION
              </label>
              <input
                type="text"
                value={formData.ein}
                onChange={(e) => handleChange("ein", e.target.value)}
                className="w-full rounded-xl border border-[#e7ded2]/80 bg-[#f4f2f0]/60 px-4 py-3 text-xs font-mono font-medium text-[#162043] outline-none transition-all focus:border-[#162043] focus:bg-white"
              />
            </div>

            {/* Treasury Email Address */}
            <div className="space-y-2">
              <label className="block text-[10px] font-bold tracking-widest text-[#635e54] uppercase">
                TREASURY EMAIL ADDRESS
              </label>
              <input
                type="email"
                value={formData.treasuryEmail}
                onChange={(e) => handleChange("treasuryEmail", e.target.value)}
                className="w-full rounded-xl border border-[#e7ded2]/80 bg-[#f4f2f0]/60 px-4 py-3 text-xs font-medium text-[#162043] outline-none transition-all focus:border-[#162043] focus:bg-white"
              />
            </div>

            {/* Base Accounting Currency Dropdown */}
            <div className="space-y-2">
              <label className="block text-[10px] font-bold tracking-widest text-[#635e54] uppercase">
                BASE ACCOUNTING CURRENCY
              </label>
              <div className="relative">
                <select
                  value={formData.currency}
                  onChange={(e) => handleChange("currency", e.target.value)}
                  className="w-full appearance-none rounded-xl border border-[#e7ded2]/80 bg-[#f4f2f0]/60 px-4 py-3 pr-10 text-xs font-bold text-[#162043] outline-none transition-all focus:border-[#162043] focus:bg-white"
                >
                  <option value="USD ($ - United States Dollar)">
                    USD ($ - United States Dollar)
                  </option>
                  <option value="EUR (€ - Euro)">EUR (€ - Euro)</option>
                  <option value="GBP (£ - British Pound)">
                    GBP (£ - British Pound)
                  </option>
                  <option value="CAD ($ - Canadian Dollar)">
                    CAD ($ - Canadian Dollar)
                  </option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#162043]" />
              </div>
            </div>

            {/* Physical Registered Address (Full Width) */}
            <div className="md:col-span-2 space-y-2">
              <label className="block text-[10px] font-bold tracking-widest text-[#635e54] uppercase">
                PHYSICAL REGISTERED ADDRESS
              </label>
              <input
                type="text"
                value={formData.address}
                onChange={(e) => handleChange("address", e.target.value)}
                className="w-full rounded-xl border border-[#e7ded2]/80 bg-[#f4f2f0]/60 px-4 py-3 text-xs font-medium text-[#162043] outline-none transition-all focus:border-[#162043] focus:bg-white"
              />
            </div>
          </div>
        </section>

        {/* 3. Alert & Dispatch Preferences Card */}
        <section className="rounded-2xl border border-[#e7ded2] bg-white p-8 shadow-xs space-y-6">
          <h2 className="font-serif text-xl font-normal text-[#162043]">
            Alert & Dispatch Preferences
          </h2>

          <div className="space-y-4">
            {/* Checkbox 1: Email Remittance */}
            <div
              onClick={() =>
                handleChange("emailRemittance", !formData.emailRemittance)
              }
              className="flex cursor-pointer items-center justify-between rounded-xl border border-[#e7ded2]/80 bg-[#f4f2f0]/60 p-4 transition-all hover:bg-[#eae6e1]/60"
            >
              <div>
                <span className="block text-xs font-bold text-[#162043]">
                  Email Remittance Confirmations
                </span>
                <span className="mt-0.5 block text-xs text-[#635e54]">
                  Receive instant alerts when a wire or card payment is settled
                </span>
              </div>

              <div
                className={`flex h-6 w-6 items-center justify-center rounded-md border transition-all ${
                  formData.emailRemittance
                    ? "border-[#162043] bg-[#162043] text-white"
                    : "border-[#b8b0a5] bg-white"
                }`}
              >
                {formData.emailRemittance && <Check className="h-4 w-4 stroke-[3]" />}
              </div>
            </div>

            {/* Checkbox 2: SMS Overdue Escalations */}
            <div
              onClick={() =>
                handleChange("smsEscalations", !formData.smsEscalations)
              }
              className="flex cursor-pointer items-center justify-between rounded-xl border border-[#e7ded2]/80 bg-[#f4f2f0]/60 p-4 transition-all hover:bg-[#eae6e1]/60"
            >
              <div>
                <span className="block text-xs font-bold text-[#162043]">
                  SMS Overdue Escalations
                </span>
                <span className="mt-0.5 block text-xs text-[#635e54]">
                  Send high priority SMS alerts for invoices past 14 days due
                </span>
              </div>

              <div
                className={`flex h-6 w-6 items-center justify-center rounded-md border transition-all ${
                  formData.smsEscalations
                    ? "border-[#162043] bg-[#162043] text-white"
                    : "border-[#b8b0a5] bg-white"
                }`}
              >
                {formData.smsEscalations && <Check className="h-4 w-4 stroke-[3]" />}
              </div>
            </div>
          </div>
        </section>

        {/* 4. Save Button */}
        <div className="flex items-center justify-end gap-4">
          {saved && (
            <span className="text-xs font-bold text-emerald-700">
              Preferences updated successfully!
            </span>
          )}
          <button
            type="submit"
            className="rounded-xl bg-[#162043] px-8 py-3.5 text-xs font-bold tracking-wider text-white shadow-sm transition-all hover:bg-[#2c365a] active:scale-[0.99]"
          >
            SAVE PREFERENCES
          </button>
        </div>
      </form>
    </div>
  )
}