"use client"

import React, { useState } from "react"
import { Download, ChevronDown } from "lucide-react"

// Quarterly Summary Interface
export interface QuarterlySummary {
  quarter: string
  invoices: string
  grossRevenue: string
  collected: string
  outstanding: string
  isActive?: boolean
}

// Initial Mock Data matching the screenshot
const quarterlyData: QuarterlySummary[] = [
  {
    quarter: "Q1 2024",
    invoices: "14 Statements",
    grossRevenue: "$112,000.00",
    collected: "$112,000.00",
    outstanding: "$0.00",
  },
  {
    quarter: "Q2 2024",
    invoices: "18 Statements",
    grossRevenue: "$148,500.00",
    collected: "$148,500.00",
    outstanding: "$0.00",
  },
  {
    quarter: "Q3 2024",
    invoices: "16 Statements",
    grossRevenue: "$125,000.00",
    collected: "$125,000.00",
    outstanding: "$0.00",
  },
  {
    quarter: "Q4 2024 (Active)",
    invoices: "12 Statements",
    grossRevenue: "$97,400.00",
    collected: "$55,100.00",
    outstanding: "$42,300.00",
    isActive: true,
  },
]

export default function ReportsPage() {
  const [selectedYear, setSelectedYear] = useState("Fiscal Year 2024")

  return (
    <div className="min-h-screen bg-[#fbf9f9] text-[#1b1c1c] p-8 space-y-6 font-sans">
      {/* 1. Top Header Banner */}
      <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-[#e7ded2] bg-white p-8 shadow-xs">
        <div>
          <span className="text-[10px] font-bold tracking-widest text-[#635e54] uppercase">
            TREASURY REPORTING
          </span>
          <h1 className="mt-1 font-serif text-3xl font-normal text-[#162043]">
            Financial Reports
          </h1>
          <p className="mt-1 text-xs font-medium text-[#635e54]">
            Comprehensive income statements, tax estimation, and quarterly performance audit.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Fiscal Year Selector Dropdown */}
          <div className="relative">
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="appearance-none rounded-xl border border-[#e7ded2] bg-[#f0eded]/60 px-4 py-3 pr-10 text-xs font-bold text-[#162043] outline-none transition-colors hover:bg-[#e7ded2]/60"
            >
              <option value="Fiscal Year 2024">Fiscal Year 2024</option>
              <option value="Fiscal Year 2023">Fiscal Year 2023</option>
              <option value="Fiscal Year 2022">Fiscal Year 2022</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#162043]" />
          </div>

          {/* Export Action Button */}
          <button className="flex items-center gap-2 rounded-xl bg-[#162043] px-6 py-3 text-xs font-bold tracking-wider text-white shadow-sm transition-all hover:bg-[#2c365a] active:scale-[0.99]">
            <Download className="h-4 w-4" />
            <span>EXPORT ANNUAL REPORT</span>
          </button>
        </div>
      </section>

      {/* 2. KPI Metric Cards */}
      <section className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {/* Gross Invoiced */}
        <div className="rounded-2xl border border-[#e7ded2] bg-white p-6 shadow-xs">
          <span className="text-[10px] font-bold tracking-widest text-[#635e54] uppercase">
            GROSS INVOICED
          </span>
          <h2 className="mt-3 font-serif text-3xl font-normal text-[#162043]">
            $482,900.00
          </h2>
        </div>

        {/* Total Settled */}
        <div className="rounded-2xl border border-[#e7ded2] bg-white p-6 shadow-xs">
          <span className="text-[10px] font-bold tracking-widest text-[#635e54] uppercase">
            TOTAL SETTLED
          </span>
          <h2 className="mt-3 font-serif text-3xl font-normal text-[#047857]">
            $440,600.00
          </h2>
        </div>

        {/* Estimated Tax */}
        <div className="rounded-2xl border border-[#e7ded2] bg-white p-6 shadow-xs">
          <span className="text-[10px] font-bold tracking-widest text-[#635e54] uppercase">
            ESTIMATED TAX (18%)
          </span>
          <h2 className="mt-3 font-serif text-3xl font-normal text-[#b45309]">
            $79,308.00
          </h2>
        </div>

        {/* Net Margin */}
        <div className="rounded-2xl border border-[#e7ded2] bg-white p-6 shadow-xs">
          <span className="text-[10px] font-bold tracking-widest text-[#635e54] uppercase">
            NET MARGIN
          </span>
          <h2 className="mt-3 font-serif text-3xl font-normal text-[#162043]">
            82.1%
          </h2>
        </div>
      </section>

      {/* 3. Quarterly Performance Table */}
      <section className="rounded-2xl border border-[#e7ded2] bg-white shadow-xs overflow-hidden">
        <div className="p-6 border-b border-[#e7ded2]/60">
          <h3 className="font-serif text-xl font-normal text-[#162043]">
            Quarterly Performance Summary
          </h3>
          <p className="text-xs text-[#635e54] mt-0.5">
            Breakdown by fiscal quarter
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#e7ded2]/60 bg-[#fbf9f9] text-[10px] font-bold tracking-widest text-[#635e54] uppercase">
                <th className="py-4 px-6 font-bold">QUARTER</th>
                <th className="py-4 px-6 font-bold">INVOICES</th>
                <th className="py-4 px-6 font-bold">GROSS REVENUE</th>
                <th className="py-4 px-6 font-bold">COLLECTED</th>
                <th className="py-4 px-6 font-bold">OUTSTANDING</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e7ded2]/50 text-[#1b1c1c]">
              {quarterlyData.map((row, idx) => (
                <tr
                  key={idx}
                  className="transition-colors hover:bg-[#fbf9f9]/60"
                >
                  {/* Quarter */}
                  <td className="py-4.5 px-6 font-bold text-[#162043]">
                    {row.quarter}
                  </td>

                  {/* Invoices Count */}
                  <td className="py-4.5 px-6 text-[#635e54]">
                    {row.invoices}
                  </td>

                  {/* Gross Revenue */}
                  <td className="py-4.5 px-6 font-bold text-[#162043]">
                    {row.grossRevenue}
                  </td>

                  {/* Collected */}
                  <td className="py-4.5 px-6 font-bold text-[#047857]">
                    {row.collected}
                  </td>

                  {/* Outstanding */}
                  <td
                    className={`py-4.5 px-6 font-bold ${
                      row.isActive ? "text-[#b45309]" : "text-[#635e54]"
                    }`}
                  >
                    {row.outstanding}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}