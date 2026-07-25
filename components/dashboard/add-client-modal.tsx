"use client";

import React, { useState } from "react";
import { X, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const supabase = createClient();

export interface Client {
  id: string;
  name: string;
  contactPerson: string;
  email: string;
  phone: string;
  address: string;
  taxId: string;
  badge: "VIP" | "PREMIUM" | "CORPORATE" | "NEW" | "LOYAL";
  lifetimeRevenue?: number;
  outstandingBalance?: number;
  clientSince?: string;
  activeProjects?: number;
  churnRisk?: string;
  avgMargin?: string;
  billingHistory?: { month: string; amount: number }[];
}

interface NewClientModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddClient?: (client: Client) => void;
  onClientCreated?: () => void;
}

export const NewClientModal: React.FC<NewClientModalProps> = ({
  isOpen,
  onClose,
  onAddClient,
  onClientCreated,
}) => {
  const [name, setName] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [taxId, setTaxId] = useState("");
  const [badge, setBadge] = useState<"VIP" | "PREMIUM" | "CORPORATE" | "NEW" | "LOYAL">("NEW");

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const resetForm = () => {
    setName("");
    setContactPerson("");
    setEmail("");
    setPhone("");
    setAddress("");
    setTaxId("");
    setBadge("NEW");
    setErrorMsg(null);
    setLoading(false);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email) return;

    setLoading(true);
    setErrorMsg(null);

    try {
      // 1. Retrieve current logged-in user
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        throw new Error("You must be logged in to register a client profile.");
      }

      // 2. Prepare payload including user_id
      const clientData = {
        user_id: user.id,
        name,
        contact_person: contactPerson || name,
        email,
        phone: phone || "+1 (555) 019-2831",
        address: address || "100 Executive Way, Suite 400, New York, NY 10001",
        tax_id: taxId || "US-00192837",
        badge,
        lifetime_revenue: 0,
        outstanding_balance: 0,
        client_since: new Date().toLocaleDateString("en-US", { month: "short", year: "numeric" }),
        active_projects: 1,
        churn_risk: "Low",
        avg_margin: "30.0%",
      };

      // 3. Insert record into Supabase
      const { data, error } = await supabase
        .from("clients")
        .insert([clientData])
        .select()
        .single();

      if (error) throw error;

      // 4. Formulate response for parent callbacks
      const createdClient: Client = {
        id: data.id,
        name: data.name,
        contactPerson: data.contact_person,
        email: data.email,
        phone: data.phone,
        address: data.address,
        taxId: data.tax_id,
        badge: data.badge,
        lifetimeRevenue: data.lifetime_revenue,
        outstandingBalance: data.outstanding_balance,
        clientSince: data.client_since,
        activeProjects: data.active_projects,
        churnRisk: data.churn_risk,
        avgMargin: data.avg_margin,
      };

      if (onAddClient) onAddClient(createdClient);
      if (onClientCreated) onClientCreated();

      handleClose();
    } catch (err: any) {
      console.error("Supabase insert error:", err);
      setErrorMsg(err.message || "Failed to create client in database.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full p-8 shadow-2xl space-y-6 relative font-sans text-[#1b1c1c]">
        <button
          type="button"
          onClick={handleClose}
          className="absolute top-4 right-4 p-2 text-[#76767f] hover:text-[#1b1c1c] transition-colors rounded-lg"
          aria-label="Close modal"
          disabled={loading}
        >
          <X className="h-5 w-5" />
        </button>

        <div>
          <h3 className="font-serif text-2xl text-[#162043]">Onboard Premier Partner</h3>
          <p className="text-xs text-[#635e54] mt-1">
            Register a new client profile in your account directory.
          </p>
        </div>

        {errorMsg && (
          <div className="bg-red-50 border border-red-200 text-red-600 px-3 py-2 rounded-xl text-xs">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block text-[10px] uppercase tracking-wider text-[#45464e] mb-1 font-semibold">
              Partner / Organization Name *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Vancover Architecture"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 bg-[#f5f3f3] border border-[#e3e2e2] rounded-xl focus:outline-none focus:bg-white focus:border-[#162043] transition-colors"
              disabled={loading}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-[#45464e] mb-1 font-semibold">
                Primary Contact Person
              </label>
              <input
                type="text"
                placeholder="Julianne Vancover"
                value={contactPerson}
                onChange={(e) => setContactPerson(e.target.value)}
                className="w-full px-3 py-2 bg-[#f5f3f3] border border-[#e3e2e2] rounded-xl focus:outline-none focus:bg-white focus:border-[#162043] transition-colors"
                disabled={loading}
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-[#45464e] mb-1 font-semibold">
                Account Designation
              </label>
              <select
                value={badge}
                onChange={(e) => setBadge(e.target.value as any)}
                className="w-full px-3 py-2 bg-[#f5f3f3] border border-[#e3e2e2] rounded-xl focus:outline-none focus:bg-white focus:border-[#162043] transition-colors"
                disabled={loading}
              >
                <option value="NEW">NEW</option>
                <option value="VIP">VIP</option>
                <option value="PREMIUM">PREMIUM</option>
                <option value="CORPORATE">CORPORATE</option>
                <option value="LOYAL">LOYAL</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-[#45464e] mb-1 font-semibold">
                Email Address *
              </label>
              <input
                type="email"
                required
                placeholder="j.vancover@arch.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 bg-[#f5f3f3] border border-[#e3e2e2] rounded-xl focus:outline-none focus:bg-white focus:border-[#162043] transition-colors"
                disabled={loading}
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-[#45464e] mb-1 font-semibold">
                Phone Number
              </label>
              <input
                type="text"
                placeholder="+1 (415) 829-0122"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 bg-[#f5f3f3] border border-[#e3e2e2] rounded-xl focus:outline-none focus:bg-white focus:border-[#162043] transition-colors"
                disabled={loading}
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] uppercase tracking-wider text-[#45464e] mb-1 font-semibold">
              Billing Address
            </label>
            <input
              type="text"
              placeholder="450 Sutter St, Suite 1200, San Francisco, CA"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-3 py-2 bg-[#f5f3f3] border border-[#e3e2e2] rounded-xl focus:outline-none focus:bg-white focus:border-[#162043] transition-colors"
              disabled={loading}
            />
          </div>

          <div>
            <label className="block text-[10px] uppercase tracking-wider text-[#45464e] mb-1 font-semibold">
              Tax Registration Number / VAT ID
            </label>
            <input
              type="text"
              placeholder="US-92831029"
              value={taxId}
              onChange={(e) => setTaxId(e.target.value)}
              className="w-full px-3 py-2 bg-[#f5f3f3] border border-[#e3e2e2] rounded-xl font-mono focus:outline-none focus:bg-white focus:border-[#162043] transition-colors"
              disabled={loading}
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#162043] hover:bg-[#2c365a] disabled:opacity-50 text-white py-3 rounded-xl font-semibold text-xs shadow-md transition-colors flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  SAVING...
                </>
              ) : (
                "SAVE PARTNER PROFILE"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export const AddClientModal = NewClientModal;