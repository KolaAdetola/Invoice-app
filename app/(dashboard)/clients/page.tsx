"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  Search,
  Download,
  UserPlus,
  Mail,
  Phone,
  ArrowRight,
  Plus,
  Loader2,
} from "lucide-react";

import { createClient } from "@/lib/supabase/client";
import { AddClientModal } from "@/components/dashboard/add-client-modal";

// Updated Client Interface reflecting contact_person replacing name
export interface Client {
  id: string | number;
  name?: string;
  contact_person?: string;
  contactPerson?: string;
  email?: string;
  phone?: string;
  badge?: string;
  category?: string;
  lifetimeRevenue?: number | string;
  outstanding?: number | string;
  activeProjects?: number;
  invoices?: Array<{ amount?: number; total?: number; status?: string }>;
}

type CategoryTab = "ALL" | "VIP" | "PREMIUM" | "CORPORATE" | "NEW" | "LOYAL";

export default function ClientsPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<CategoryTab>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [isClientModalOpen, setIsClientModalOpen] = useState(false);

  const supabase = createClient();

  // 1. Fetch Clients from Supabase with relational invoices
  const fetchClients = async () => {
    setIsLoading(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      // 🔴 1. Guard against unauthenticated sessions
      if (!user) {
        console.warn("No active session found.");
        setIsLoading(false);
        return;
      }

      // 🔴 2. Pass user.id as the second argument to .eq()
      const { data, error } = await supabase
        .from("clients")
        .select("*")
        .eq("user_id", user.id) // 👈 FIXED: Added user.id
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching clients:", error.message);
      } else if (data) {
        setClients(data);
      }
    } catch (err) {
      console.error("Unexpected error fetching clients:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchClients();
  }, []);

  // Helper resolvers for field normalization
  const getClientDisplayName = (client: Client) =>
    client.contact_person ||
    client.contactPerson ||
    client.name ||
    "Unnamed Client";

  const getCategory = (client: Client) =>
    (client.badge || client.category || "CORPORATE").toUpperCase();

  // Dynamically calculate revenue or read saved field
  const getLifetimeRevenue = (client: Client): number => {
    if (client.invoices && Array.isArray(client.invoices)) {
      return client.invoices
        .filter((inv) =>
          ["PAID", "COMPLETED", "SETTLED"].includes(
            String(inv.status || "").toUpperCase(),
          ),
        )
        .reduce((sum, inv) => sum + (Number(inv.amount || inv.total) || 0), 0);
    }
    return Number(client.lifetimeRevenue) || 0;
  };

  // Dynamically calculate outstanding revenue
  const getOutstanding = (client: Client): number => {
    if (client.invoices && Array.isArray(client.invoices)) {
      return client.invoices
        .filter((inv) =>
          ["PENDING", "UNPAID", "OVERDUE"].includes(
            String(inv.status || "").toUpperCase(),
          ),
        )
        .reduce((sum, inv) => sum + (Number(inv.amount || inv.total) || 0), 0);
    }
    return Number(client.outstanding) || 0;
  };

  // Dynamic filter
  const filteredClients = useMemo(() => {
    return clients.filter((client) => {
      const category = getCategory(client);
      const matchesTab = activeTab === "ALL" || category === activeTab;

      const query = searchQuery.toLowerCase();
      const displayName = getClientDisplayName(client).toLowerCase();
      const email = (client.email || "").toLowerCase();

      const nameMatch = displayName.includes(query);
      const emailMatch = email.includes(query);

      return matchesTab && (nameMatch || emailMatch);
    });
  }, [clients, activeTab, searchQuery]);

  // Average LTV calculation for top banner
  const averageLTV = useMemo(() => {
    if (clients.length === 0) return 0;
    const total = clients.reduce((acc, c) => acc + getLifetimeRevenue(c), 0);
    return total / clients.length;
  }, [clients]);

  // CSV Export Handler
  const handleExportCSV = () => {
    if (clients.length === 0) return;
    const headers = [
      "ID",
      "Contact Person / Name",
      "Email",
      "Phone",
      "Category",
    ];
    const rows = filteredClients.map((c) => [
      c.id,
      `"${getClientDisplayName(c)}"`,
      c.email || "",
      c.phone || "",
      getCategory(c),
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `client_directory_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-[#fbf9f9] text-[#1b1c1c] p-8 space-y-6 font-sans">
      {/* 1. Header Banner */}
      <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-[#e7ded2] bg-white p-8 shadow-xs">
        <div>
          <span className="text-[10px] font-bold tracking-widest text-[#635e54] uppercase">
            PARTNER DIRECTORY
          </span>
          <h1 className="mt-1 font-serif text-3xl font-normal text-[#162043]">
            Client Directory
          </h1>
          <p className="mt-1 text-xs font-medium text-[#635e54]">
            Managing{" "}
            <span className="font-bold text-[#1b1c1c]">
              {clients.length} premier accounts
            </span>{" "}
            with an average lifetime value of{" "}
            <span className="font-bold text-[#1b1c1c]">
              $
              {averageLTV.toLocaleString("en-US", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </span>
            .
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-2 rounded-xl bg-[#efeded] px-5 py-3 text-xs font-bold tracking-wider text-[#162043] transition-colors hover:bg-[#e7ded2]"
          >
            <Download className="h-4 w-4" />
            <span>EXPORT CSV</span>
          </button>
          <button
            onClick={() => setIsClientModalOpen(true)}
            className="flex items-center gap-2 rounded-xl bg-[#162043] px-5 py-3 text-xs font-bold tracking-wider text-white shadow-sm transition-all hover:bg-[#2c365a] active:scale-[0.99]"
          >
            <UserPlus className="h-4 w-4" />
            <span>ONBOARD NEW CLIENT</span>
          </button>
        </div>
      </section>

      {/* 2. Controls: Filter Tabs & Search */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {/* Category Tabs */}
        <div className="inline-flex rounded-xl border border-[#e7ded2] bg-[#f0eded]/60 p-1 overflow-x-auto">
          {(
            [
              "ALL",
              "VIP",
              "PREMIUM",
              "CORPORATE",
              "NEW",
              "LOYAL",
            ] as CategoryTab[]
          ).map((tab) => {
            const isActive = activeTab === tab;
            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`rounded-lg px-5 py-1.5 text-xs font-bold transition-all whitespace-nowrap ${
                  isActive
                    ? "bg-white text-[#162043] shadow-xs"
                    : "text-[#635e54] hover:text-[#162043]"
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#76767f]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter partners by name..."
            className="w-full rounded-xl border border-[#e7ded2] bg-white py-2.5 pl-10 pr-4 text-xs font-medium text-[#1b1c1c] placeholder-[#76767f] outline-none transition-all focus:border-[#162043]"
          />
        </div>
      </div>

      {/* 3. Client Cards Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-[#162043]" />
        </div>
      ) : (
        <section className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredClients.map((client) => {
            const category = getCategory(client);
            const ltv = getLifetimeRevenue(client);
            const outstanding = getOutstanding(client);
            const displayName = getClientDisplayName(client);

            return (
              <div
                key={client.id}
                className="flex flex-col justify-between rounded-2xl border border-[#e7ded2] bg-white p-6 shadow-xs transition-shadow hover:shadow-md"
              >
                <div>
                  {/* Card Header & Badge */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="overflow-hidden">
                      <h3 className="font-serif capitalize text-xl font-normal text-[#162043] truncate">
                        {displayName}
                      </h3>
                      <p className="text-xs capitalize text-[#635e54] truncate">
                        {client.contact_person && client.name
                          ? client.contact_person
                          : "Client Partner"}
                      </p>
                    </div>

                    {/* Category Badge Styling */}
                    {category === "VIP" && (
                      <span className="shrink-0 rounded-md bg-[#f3e8ff] px-2.5 py-0.5 text-[10px] font-bold text-[#7e22ce]">
                        VIP
                      </span>
                    )}
                    {category === "PREMIUM" && (
                      <span className="shrink-0 rounded-md bg-[#dbeafe] px-2.5 py-0.5 text-[10px] font-bold text-[#1e40af]">
                        PREMIUM
                      </span>
                    )}
                    {category === "CORPORATE" && (
                      <span className="shrink-0 rounded-md bg-[#e5e7eb] px-2.5 py-0.5 text-[10px] font-bold text-[#374151]">
                        CORPORATE
                      </span>
                    )}
                    {!["VIP", "PREMIUM", "CORPORATE"].includes(category) && (
                      <span className="shrink-0 rounded-md bg-[#f3f4f6] px-2.5 py-0.5 text-[10px] font-bold text-[#4b5563]">
                        {category}
                      </span>
                    )}
                  </div>

                  {/* Contact Info */}
                  <div className="mt-5 space-y-2 text-xs text-[#635e54]">
                    <div className="flex items-center gap-2.5">
                      <Mail className="h-4 w-4 shrink-0 text-[#76767f]" />
                      <span className="truncate">
                        {client.email || "No email provided"}
                      </span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <Phone className="h-4 w-4 shrink-0 text-[#76767f]" />
                      <span className="truncate">
                        {client.phone || "No phone provided"}
                      </span>
                    </div>
                  </div>

                  {/* Financial Metrics Sub-card */}
                  <div className="mt-6 flex items-center justify-between rounded-xl bg-[#f8f6f4] p-3.5 border border-[#e7ded2]/60">
                    <div>
                      <span className="block text-[9px] font-bold tracking-widest text-[#635e54] uppercase">
                        LIFETIME REVENUE
                      </span>
                      <span className="text-xs font-bold text-[#162043]">
                        $
                        {ltv.toLocaleString("en-US", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </span>
                    </div>

                    <div>
                      <span className="block text-[9px] font-bold tracking-widest text-[#635e54] uppercase">
                        OUTSTANDING
                      </span>
                      <span className="text-xs font-bold text-[#c2410c]">
                        $
                        {outstanding.toLocaleString("en-US", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Footer Action */}
                <div className="mt-6 pt-4 border-t border-[#e7ded2]/60 flex items-center justify-between">
                  <span className="text-xs font-medium text-[#635e54]">
                    {client.activeProjects ?? client.invoices?.length ?? 0}{" "}
                    Active Projects
                  </span>
                  <Link
                    href={`/clients/${client.id}`}
                    className="group flex items-center gap-1 text-xs font-bold text-[#162043] transition-colors hover:text-[#2c365a]"
                  >
                    <span>View Profile</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </Link>
                </div>
              </div>
            );
          })}

          {/* 4. Dashed "Onboard New Partner" Action Card */}
          <button
            onClick={() => setIsClientModalOpen(true)}
            className="group flex min-h-[320px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#b8b0a5] bg-[#fbf9f9]/50 p-6 text-center transition-all hover:border-[#162043] hover:bg-white/80 active:scale-[0.99]"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#e7ded2] bg-white text-[#162043] shadow-xs transition-transform group-hover:scale-110">
              <Plus className="h-5 w-5 stroke-[2]" />
            </div>
            <h3 className="mt-4 font-serif text-xl font-normal text-[#162043]">
              Onboard New Partner
            </h3>
            <p className="mt-2 text-xs text-[#635e54]">
              Add a premier client account to your portal
            </p>
          </button>
        </section>
      )}

      {/* Onboard Client Modal */}
      <AddClientModal
        isOpen={isClientModalOpen}
        onClose={() => setIsClientModalOpen(false)}
        onClientCreated={() => {
          fetchClients();
        }}
      />
    </div>
  );
}
