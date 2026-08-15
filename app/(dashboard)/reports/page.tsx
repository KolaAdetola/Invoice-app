"use client";

import React, { useState, useEffect, useMemo } from "react";
import { Download, ChevronDown, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export interface QuarterlySummary {
  quarter: string;
  invoices: string;
  grossRevenue: string;
  collected: string;
  outstanding: string;
  isActive?: boolean;
  rawGross: number;
  rawCollected: number;
}

interface ClientOption {
  id: string;
  contact_person: string;
}

export default function ReportsPage() {
  const [selectedYear, setSelectedYear] = useState<string>(
    new Date().getFullYear().toString(),
  );
  const [selectedClientId, setSelectedClientId] = useState<string>("ALL");
  const [clients, setClients] = useState<ClientOption[]>([]);
  const [invoices, setInvoices] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const supabase = createClient();

  // 1. Fetch Invoices and Clients from Supabase
  useEffect(() => {
    async function fetchData() {
      setIsLoading(true);
      try {
        // Get currently logged-in user
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
          setIsLoading(false);
          return;
        }

        // 1. Fetch clients scoped to current user
        const { data: clientsData, error: clientsError } = await supabase
          .from("clients")
          .select("id, contact_person, email")
          .eq("user_id", user.id) // <--- SCOPE BY USER
          .order("contact_person", { ascending: true });

        if (clientsError) {
          console.error("Error fetching clients:", clientsError.message);
        } else if (clientsData) {
          setClients(clientsData);
        }

        // 2. Fetch invoices scoped to current user
        const { data: invoicesData, error: invoicesError } = await supabase
          .from("invoices")
          .select("*")
          .eq("user_id", user.id) // <--- SCOPE BY USER
          .order("issue_date", { ascending: false });

        if (invoicesError) {
          console.error(
            "Error fetching reports invoices:",
            invoicesError.message,
          );
        } else if (invoicesData) {
          setInvoices(invoicesData);

          // Set default selected year to latest available year if data exists
          const years = invoicesData
            .map((inv) => {
              const d = inv.issue_date || inv.created_at;
              return d ? new Date(d).getFullYear().toString() : null;
            })
            .filter((y): y is string => y !== null && !isNaN(Number(y)));

          if (years.length > 0) {
            const maxYear = Math.max(...years.map(Number)).toString();
            setSelectedYear(maxYear);
          }
        }
      } catch (err) {
        console.error("Unexpected error fetching reports:", err);
      } finally {
        setIsLoading(false);
      }
    }

    fetchData();
  }, []);

  // 2. Extract Available Years Dynamically
  const availableYears = useMemo(() => {
    const yearsSet = new Set<string>();
    const currentYearStr = new Date().getFullYear().toString();
    yearsSet.add(currentYearStr); // Always include current year

    invoices.forEach((inv) => {
      const dateVal = inv.issue_date || inv.created_at;
      if (dateVal) {
        const yr = new Date(dateVal).getFullYear().toString();
        if (!isNaN(Number(yr))) yearsSet.add(yr);
      }
    });
    return Array.from(yearsSet).sort((a, b) => Number(b) - Number(a));
  }, [invoices]);

  // 3. Compute Quarterly Breakdown for Selected Year & Client Filter
  const quarterlyData = useMemo(() => {
    const quartersMap: Record<
      number,
      { count: number; gross: number; collected: number; outstanding: number }
    > = {
      1: { count: 0, gross: 0, collected: 0, outstanding: 0 },
      2: { count: 0, gross: 0, collected: 0, outstanding: 0 },
      3: { count: 0, gross: 0, collected: 0, outstanding: 0 },
      4: { count: 0, gross: 0, collected: 0, outstanding: 0 },
    };

    const currentYearNum = new Date().getFullYear();
    const currentQuarter = Math.floor(new Date().getMonth() / 3) + 1;

    invoices.forEach((inv) => {
      // Apply Client Filter
      if (selectedClientId !== "ALL" && inv.client_id !== selectedClientId) {
        return;
      }

      const dateVal = inv.issue_date || inv.created_at;
      if (!dateVal) return;

      const invDate = new Date(dateVal);
      if (invDate.getFullYear().toString() !== selectedYear) return;

      const q = Math.floor(invDate.getMonth() / 3) + 1;
      const amt = Number(inv.total ?? inv.subtotal ?? 0);
      const status = String(inv.status || "").toUpperCase();

      quartersMap[q].count += 1;
      quartersMap[q].gross += amt;

      if (["PAID", "SETTLED", "COMPLETED"].includes(status)) {
        quartersMap[q].collected += amt;
      } else {
        quartersMap[q].outstanding += amt;
      }
    });

    return [1, 2, 3, 4].map((q) => {
      const isCurrentActive =
        selectedYear === currentYearNum.toString() && q === currentQuarter;

      const gross = quartersMap[q].gross;
      const collected = quartersMap[q].collected;
      const outstanding = quartersMap[q].outstanding;

      return {
        quarter: `Q${q} ${selectedYear}${isCurrentActive ? " (Active)" : ""}`,
        invoices: `${quartersMap[q].count} Statements`,
        grossRevenue: `$${gross.toLocaleString("en-US", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}`,
        collected: `$${collected.toLocaleString("en-US", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}`,
        outstanding: `$${outstanding.toLocaleString("en-US", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}`,
        isActive: isCurrentActive || outstanding > 0,
        rawGross: gross,
        rawCollected: collected,
      };
    });
  }, [invoices, selectedYear, selectedClientId]);

  // 4. Compute Top KPI Metrics
  const { grossInvoiced, totalSettled, estimatedTax, netMargin } =
    useMemo(() => {
      const gross = quarterlyData.reduce((acc, q) => acc + q.rawGross, 0);
      const settled = quarterlyData.reduce((acc, q) => acc + q.rawCollected, 0);
      const tax = settled * 0.02; // 18% Tax Rate on Settled Revenue
      const margin = gross > 0 ? ((settled / gross) * 100).toFixed(1) : "0.0";

      return {
        grossInvoiced: gross,
        totalSettled: settled,
        estimatedTax: tax,
        netMargin: `${margin}%`,
      };
    }, [quarterlyData]);

  // 5. Handle CSV Export Action
  const handleExportCSV = () => {
    const headers = [
      "Quarter",
      "Statements Count",
      "Gross Revenue",
      "Collected",
      "Outstanding",
    ];
    const rows = quarterlyData.map((q) => [
      `"${q.quarter}"`,
      `"${q.invoices}"`,
      `"${q.grossRevenue}"`,
      `"${q.collected}"`,
      `"${q.outstanding}"`,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `Financial_Report_${selectedYear}_${
        selectedClientId === "ALL" ? "All_Clients" : selectedClientId
      }.csv`,
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-[#fbf9f9] text-[#1b1c1c] p-8 space-y-6 font-sans">
      {/* 1. Top Header Banner */}
      <section className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between rounded-2xl border border-[#e7ded2] bg-white p-8 shadow-xs">
        <div>
          <span className="text-[10px] font-bold tracking-widest text-[#635e54] uppercase">
            TREASURY REPORTING
          </span>
          <h1 className="mt-1 font-serif text-3xl font-normal text-[#162043]">
            Financial Reports
          </h1>
          <p className="mt-1 text-xs font-medium text-[#635e54]">
            Comprehensive income statements, tax estimation, and quarterly
            performance audit.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Client Selector Dropdown */}
          <div className="relative">
            <select
              value={selectedClientId}
              onChange={(e) => setSelectedClientId(e.target.value)}
              className="appearance-none rounded-xl border border-[#e7ded2] bg-[#f0eded]/60 px-4 py-3 pr-10 text-xs font-bold text-[#162043] outline-none transition-colors hover:bg-[#e7ded2]/60 cursor-pointer max-w-[200px] truncate"
            >
              <option value="ALL">All Clients</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.contact_person || "Unnamed Client"}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#162043]" />
          </div>

          {/* Fiscal Year Selector Dropdown */}
          <div className="relative">
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="appearance-none rounded-xl border border-[#e7ded2] bg-[#f0eded]/60 px-4 py-3 pr-10 text-xs font-bold text-[#162043] outline-none transition-colors hover:bg-[#e7ded2]/60 cursor-pointer"
            >
              {availableYears.map((yr) => (
                <option key={yr} value={yr}>
                  Fiscal Year {yr}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#162043]" />
          </div>

          {/* Export Action Button */}
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-2 rounded-xl bg-[#162043] px-6 py-3 text-xs font-bold tracking-wider text-white shadow-sm transition-all hover:bg-[#2c365a] active:scale-[0.99] cursor-pointer"
          >
            <Download className="h-4 w-4" />
            <span>EXPORT REPORT</span>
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
          <h2 className="mt-3 font-serif text-[26px] font-normal text-[#162043]">
            ₦
            {grossInvoiced.toLocaleString("en-US", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </h2>
        </div>

        {/* Total Settled */}
        <div className="rounded-2xl border border-[#e7ded2] bg-white p-6 shadow-xs">
          <span className="text-[10px] font-bold tracking-widest text-[#635e54] uppercase">
            TOTAL SETTLED
          </span>
          <h2 className="mt-3 font-serif text-[26px] font-normal text-[#047857]">
            ₦
            {totalSettled.toLocaleString("en-US", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </h2>
        </div>

        {/* Estimated Tax */}
        <div className="rounded-2xl border border-[#e7ded2] bg-white p-6 shadow-xs">
          <span className="text-[10px] font-bold tracking-widest text-[#635e54] uppercase">
            ESTIMATED TAX (18%)
          </span>
          <h2 className="mt-3 font-serif text-[26px] font-normal text-[#b45309]">
            ₦
            {estimatedTax.toLocaleString("en-US", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </h2>
        </div>

        {/* Net Margin */}
        <div className="rounded-2xl border border-[#e7ded2] bg-white p-6 shadow-xs">
          <span className="text-[10px] font-bold tracking-widest text-[#635e54] uppercase">
            COLLECTION MARGIN
          </span>
          <h2 className="mt-3 font-serif text-[26px] font-normal text-[#162043]">
            {netMargin}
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
          {isLoading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="h-8 w-8 animate-spin text-[#162043]" />
            </div>
          ) : (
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
                    <td className="py-4.5 px-6 font-bold text-[#162043]">
                      {row.quarter}
                    </td>
                    <td className="py-4.5 px-6 text-[#635e54]">
                      {row.invoices}
                    </td>
                    <td className="py-4.5 px-6 font-bold text-[#162043]">
                      {row.grossRevenue}
                    </td>
                    <td className="py-4.5 px-6 font-bold text-[#047857]">
                      {row.collected}
                    </td>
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
          )}
        </div>
      </section>
    </div>
  );
}
