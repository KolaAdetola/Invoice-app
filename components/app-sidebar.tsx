"use client";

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

  return (
    <Sidebar className="border-r border-stone-200 bg-[#FAFAFA] text-stone-800">
      {/* 1. Header: Logo & Branding */}
      <SidebarHeader className="px-6 py-6 border-b border-stone-200/80">
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#162244] text-white shadow-md">
            <span className="font-serif text-2xl italic font-normal">A</span>
          </div>
          <div className="flex flex-col">
            <span className="font-serif text-xl font-medium tracking-tight text-[#162244]">
              Aurelius
            </span>
            <span className="text-[10px] font-bold tracking-widest text-stone-500 uppercase">
              Premier Management
            </span>
          </div>
        </div>
      </SidebarHeader>

      {/* 2. Main Content & Navigation */}
      <SidebarContent className="px-4 py-4 space-y-4">
        {/* Call-to-action Button */}
        <div className="px-2 pt-2">
          <button className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#162244] py-3 text-xs font-bold tracking-wider text-white shadow-md transition-all hover:bg-[#1f2d57] active:scale-[0.99]">
            <Plus className="h-4 w-4 stroke-[2.5]" />
            <span>CREATE INVOICE</span>
          </button>
        </div>

        {/* Navigation Menu */}
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu className="space-y-1">
              {navItems.map((item) => {
                const isActive = pathname === item.href;

                return (
                  <SidebarMenuItem key={item.title}>
                    <Link
                      href={item.href}
                      className="flex items-center gap-3 cursor-default"
                    >
                      <SidebarMenuButton
                        asChild
                        isActive={isActive}
                        className={`h-11 rounded-xl px-3.5 py-2 transition-colors ${
                          isActive
                            ? "bg-[#e7ded2] font-semibold text-[#162244] hover:bg-[#E2DCd3]"
                            : "text-stone-600 hover:bg-stone-200/50 hover:text-stone-900"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <item.icon className="h-5 w-5 stroke-[1.75]" />
                          <span className="text-sm font-medium">
                            {item.title}
                          </span>
                        </div>
                      </SidebarMenuButton>
                    </Link>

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

      {/* 3. Footer: User Profile Card & Logout */}
      <SidebarFooter className="p-4 border-t border-stone-200/80">
        <div className="flex items-center justify-between rounded-2xl bg-stone-100/80 p-3 shadow-sm border border-stone-200/60">
          <div className="flex items-center gap-3">
            {/* Avatar with Status Dot */}
            <div className="relative h-10 w-10">
              <img
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=256"
                alt="Marcus Vane"
                className="h-full w-full rounded-full object-cover"
              />
              <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
            </div>

            {/* User Info */}
            <div className="flex flex-col">
              <span className="text-sm font-bold text-stone-900 leading-tight">
                Marcus Vane
              </span>
              <span className="text-xs font-medium text-stone-500">
                Principal Partner
              </span>
            </div>
          </div>

          {/* Connected Logout Action */}
          <form action={logout}>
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