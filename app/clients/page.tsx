"use client"

import React, { useState, useMemo } from "react"
import {
  Search,
  Download,
  UserPlus,
  Mail,
  Phone,
  ArrowRight,
  Plus,
} from "lucide-react"

// Client Profile Type Definition
export interface Client {
  id: string
  name: string
  contactPerson: string
  email: string
  phone: string
  category: "VIP" | "PREMIUM" | "CORPORATE" | "NEW" | "LOYAL"
  lifetimeRevenue: string
  outstanding: string
  activeProjects: number
}

// Initial Mock Data matching the design
const initialClients: Client[] = [
  {
    id: "1",
    name: "Julianne Vancouver",
    contactPerson: "Julianne Vancouver",
    email: "j.vancouver@vancouverarch.com",
    phone: "+1 (415) 829-0122",
    category: "VIP",
    lifetimeRevenue: "$142,500.00",
    outstanding: "$24,300.00",
    activeProjects: 4,
  },
  {
    id: "2",
    name: "Aurelian Studio",
    contactPerson: "Marcus Vane",
    email: "m.vane@aurelianstudio.com",
    phone: "+1 (212) 555-0192",
    category: "PREMIUM",
    lifetimeRevenue: "$248,500.00",
    outstanding: "$12,400.00",
    activeProjects: 3,
  },
  {
    id: "3",
    name: "Sovereign Inc",
    contactPerson: "Thomas Wright",
    email: "t.wright@sovereign.co",
    phone: "+1 (310) 555-0144",
    category: "CORPORATE",
    lifetimeRevenue: "$94,200.00",
    outstanding: "$45,000.00",
    activeProjects: 2,
  },
]

type CategoryTab = "ALL" | "VIP" | "PREMIUM" | "CORPORATE" | "NEW" | "LOYAL"

export default function ClientsPage() {
  const [clients] = useState<Client[]>(initialClients)
  const [activeTab, setActiveTab] = useState<CategoryTab>("ALL")
  const [searchQuery, setSearchQuery] = useState("")

  // Filter clients dynamically by tag & search query
  const filteredClients = useMemo(() => {
    return clients.filter((client) => {
      const matchesTab =
        activeTab === "ALL" || client.category === activeTab
      const matchesSearch =
        client.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        client.contactPerson.toLowerCase().includes(searchQuery.toLowerCase()) ||
        client.email.toLowerCase().includes(searchQuery.toLowerCase())

      return matchesTab && matchesSearch
    })
  }, [clients, activeTab, searchQuery])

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
            Managing 6 premier accounts with an average lifetime value of{" "}
            <span className="font-bold text-[#1b1c1c]">$142,500.00</span>.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 rounded-xl bg-[#efeded] px-5 py-3 text-xs font-bold tracking-wider text-[#162043] transition-colors hover:bg-[#e7ded2]">
            <Download className="h-4 w-4" />
            <span>EXPORT CSV</span>
          </button>
          <button className="flex items-center gap-2 rounded-xl bg-[#162043] px-5 py-3 text-xs font-bold tracking-wider text-white shadow-sm transition-all hover:bg-[#2c365a] active:scale-[0.99]">
            <UserPlus className="h-4 w-4" />
            <span>ONBOARD NEW CLIENT</span>
          </button>
        </div>
      </section>

      {/* 2. Controls: Filter Tabs & Search */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {/* Category Tabs */}
        <div className="inline-flex rounded-xl border border-[#e7ded2] bg-[#f0eded]/60 p-1">
          {(["ALL", "VIP", "PREMIUM", "CORPORATE", "NEW", "LOYAL"] as CategoryTab[]).map(
            (tab) => {
              const isActive = activeTab === tab
              return (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`rounded-lg px-5 py-1.5 text-xs font-bold transition-all ${
                    isActive
                      ? "bg-white text-[#162043] shadow-xs"
                      : "text-[#635e54] hover:text-[#162043]"
                  }`}
                >
                  {tab}
                </button>
              )
            }
          )}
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
      <section className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filteredClients.map((client) => (
          <div
            key={client.id}
            className="flex flex-col justify-between rounded-2xl border border-[#e7ded2] bg-white p-6 shadow-xs transition-shadow hover:shadow-md"
          >
            <div>
              {/* Card Header & Badge */}
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-serif text-xl font-normal text-[#162043]">
                    {client.name}
                  </h3>
                  <p className="text-xs text-[#635e54]">{client.contactPerson}</p>
                </div>

                {/* Category Badge Styling */}
                {client.category === "VIP" && (
                  <span className="rounded-md bg-[#f3e8ff] px-2.5 py-0.5 text-[10px] font-bold text-[#7e22ce]">
                    VIP
                  </span>
                )}
                {client.category === "PREMIUM" && (
                  <span className="rounded-md bg-[#dbeafe] px-2.5 py-0.5 text-[10px] font-bold text-[#1e40af]">
                    PREMIUM
                  </span>
                )}
                {client.category === "CORPORATE" && (
                  <span className="rounded-md bg-[#e5e7eb] px-2.5 py-0.5 text-[10px] font-bold text-[#374151]">
                    CORPORATE
                  </span>
                )}
              </div>

              {/* Contact Info */}
              <div className="mt-5 space-y-2 text-xs text-[#635e54]">
                <div className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 shrink-0 text-[#76767f]" />
                  <span className="truncate">{client.email}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 shrink-0 text-[#76767f]" />
                  <span>{client.phone}</span>
                </div>
              </div>

              {/* Financial Metrics Sub-card */}
              <div className="mt-6 flex items-center justify-between rounded-xl bg-[#f8f6f4] p-3.5 border border-[#e7ded2]/60">
                <div>
                  <span className="block text-[9px] font-bold tracking-widest text-[#635e54] uppercase">
                    LIFETIME REVENUE
                  </span>
                  <span className="text-xs font-bold text-[#162043]">
                    {client.lifetimeRevenue}
                  </span>
                </div>

                <div>
                  <span className="block text-[9px] font-bold tracking-widest text-[#635e54] uppercase">
                    OUTSTANDING
                  </span>
                  <span className="text-xs font-bold text-[#c2410c]">
                    {client.outstanding}
                  </span>
                </div>
              </div>
            </div>

            {/* Footer Action */}
            <div className="mt-6 pt-4 border-t border-[#e7ded2]/60 flex items-center justify-between">
              <span className="text-xs font-medium text-[#635e54]">
                {client.activeProjects} Active Projects
              </span>
              <button className="group flex items-center gap-1 text-xs font-bold text-[#162043] transition-colors hover:text-[#2c365a]">
                <span>View Profile</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </button>
            </div>
          </div>
        ))}

        {/* 4. Dashed "Onboard New Partner" Action Card (Second Picture) */}
        <button className="group flex min-h-[320px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#b8b0a5] bg-[#fbf9f9]/50 p-6 text-center transition-all hover:border-[#162043] hover:bg-white/80 active:scale-[0.99]">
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
    </div>
  )
}