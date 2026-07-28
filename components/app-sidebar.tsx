"use client";

import React, { useEffect, useState } from "react";
import {
  Plus,
  LayoutGrid,
  FileText,
  Users,
  CreditCard,
  Shuffle,
  BarChart2,
  Settings,
  LogOut,
  Loader2,
} from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuItem,
  SidebarMenuButton,
} from "@/components/ui/sidebar";
import Link from "next/link";
import { logout } from "@/actions/auth";
import { usePathname } from "next/navigation";
import { createClient } from "@/lib/supabase/client"; // Adjust path if needed

// Navigation items configuration
const navItems = [
  { title: "Dashboard", icon: LayoutGrid, href: "/dashboard" },
  { title: "Invoices", icon: FileText, badge: "3", href: "/invoices" },
  { title: "Clients", icon: Users, badge: "6", href: "/clients" },
  { title: "Payments", icon: CreditCard, href: "/payments" },
  { title: "Templates", icon: Shuffle, href: "/templates" },
  { title: "Reports", icon: BarChart2, href: "/reports" },
  { title: "Settings", icon: Settings, href: "/settings" },
];

export function AppSidebar() {
  const pathname = usePathname();
  const supabase = createClient();

  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<{
    fullName: string;
    role: string;
    companyName: string;
    companySubtitle: string;
    avatarUrl: string | null;
  }>({
    fullName: "User Account",
    role: "Member",
    companyName: "Aurelius",
    companySubtitle: "Management",
    avatarUrl: null,
  });

  useEffect(() => {
    async function loadUserData() {
      try {
        setLoading(true);

        // 1. Get authenticated user
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError || !user) return;

        // 2. Fetch user profile and organization details
        const { data, error } = await supabase
          .from("profiles")
          .select("full_name, role, avatar_url, company_name, company_subtitle")
          .eq("id", user.id)
          .single();

        if (data && !error) {
          setProfile({
            fullName:
              data.full_name ||
              user.user_metadata?.full_name ||
              user.email?.split("@")[0] ||
              "User Account",
            role: data.role || "Member",
            companyName: data.company_name || "Aurelius",
            companySubtitle: data.company_subtitle || "Management",
            avatarUrl: data.avatar_url || user.user_metadata?.avatar_url || null,
          });
        } else {
          // Fallback using Auth metadata
          const name =
            user.user_metadata?.full_name || user.email?.split("@")[0] || "User Account";
          setProfile((prev) => ({
            ...prev,
            fullName: name,
            avatarUrl: user.user_metadata?.avatar_url || null,
          }));
        }
      } catch (err) {
        console.error("Error fetching user sidebar profile:", err);
      } finally {
        setLoading(false);
      }
    }

    loadUserData();
  }, [supabase]);

  // Generate fallback avatar initials
  const initials = profile.fullName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .substring(0, 2)
    .toUpperCase();

  const brandInitial = profile.companyName.charAt(0).toUpperCase() || "A";

  return (
    <Sidebar className="border-r border-stone-200 bg-[#FAFAFA] text-stone-800">
      {/* 1. Header: Logo & Dynamic Branding */}
      <SidebarHeader className="px-6 py-6 border-b border-stone-200/80">
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#162244] text-white shadow-md">
            <span className="font-serif text-2xl italic font-normal">
              {brandInitial}
            </span>
          </div>
          <div className="flex flex-col">
            <span className="font-serif text-xl font-medium tracking-tight text-[#162244]">
              {profile.companyName}
            </span>
            <span className="text-[10px] font-bold tracking-widest text-stone-500 uppercase">
              {profile.companySubtitle}
            </span>
          </div>
        </div>
      </SidebarHeader>

      {/* 2. Main Content & Navigation */}
      <SidebarContent className="px-4 py-4 space-y-4">
        {/* Call-to-action Button */}
        <div className="px-2 pt-2">
          <Link href="/invoices/new" className="block w-full">
            <button className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#162244] py-3 text-xs font-bold tracking-wider text-white shadow-md transition-all hover:bg-[#1f2d57] active:scale-[0.99]">
              <Plus className="h-4 w-4 stroke-[2.5]" />
              <span>CREATE INVOICE</span>
            </button>
          </Link>
        </div>

        {/* Navigation Menu */}
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu className="space-y-1">
              {navItems.map((item) => {
                const isActive = pathname === item.href;

                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive}
                      className={`h-11 rounded-xl px-3.5 py-2 transition-colors ${
                        isActive
                          ? "bg-[#e7ded2] font-semibold text-[#162244] hover:bg-[#E2DCd3]"
                          : "text-stone-600 hover:bg-stone-200/50 hover:text-stone-900"
                      }`}
                    >
                      <Link href={item.href} className="flex items-center gap-3 w-full">
                        <item.icon className="h-5 w-5 stroke-[1.75]" />
                        <span className="text-sm font-medium">{item.title}</span>
                      </Link>
                    </SidebarMenuButton>

                    {/* Badge Counter */}
                    {item.badge && (
                      <SidebarMenuBadge className="right-3 hidden rounded-full bg-stone-200/80 px-2 py-0.5 text-xs font-medium text-stone-600">
                        {item.badge}
                      </SidebarMenuBadge>
                    )}
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      {/* 3. Footer: Dynamic User Profile Card & Logout */}
      <SidebarFooter className="p-4 border-t border-stone-200/80">
        <div className="flex items-center justify-between rounded-2xl bg-stone-100/80 p-3 shadow-sm border border-stone-200/60">
          <div className="flex items-center gap-3 overflow-hidden">
            {/* Dynamic Avatar with Status Indicator */}
            <div className="relative h-10 w-10 shrink-0">
              {loading ? (
                <div className="flex h-full w-full items-center justify-center rounded-full bg-stone-200">
                  <Loader2 className="h-4 w-4 animate-spin text-stone-500" />
                </div>
              ) : profile.avatarUrl ? (
                <img
                  src={profile.avatarUrl}
                  alt={profile.fullName}
                  className="h-full w-full rounded-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center rounded-full bg-[#162244] text-xs font-bold text-white">
                  {initials}
                </div>
              )}
              <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
            </div>

            {/* Dynamic User Info */}
            <div className="flex flex-col truncate">
              <span className="text-sm font-bold text-stone-900 leading-tight truncate">
                {profile.fullName}
              </span>
              <span className="text-xs font-medium text-stone-500 truncate">
                {profile.role}
              </span>
            </div>
          </div>

          {/* Connected Logout Action */}
          <form action={logout} className="shrink-0">
            <button
              type="submit"
              title="Sign out"
              className="text-stone-500 hover:text-rose-600 transition-colors p-1.5 rounded-lg hover:bg-rose-50"
            >
              <LogOut className="h-5 w-5" />
            </button>
          </form>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}