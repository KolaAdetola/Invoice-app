// "use client";

// import React, { useState } from "react";
// import { useRouter } from "next/navigation";
// import {
//   LayoutDashboard,
//   FileText,
//   Users,
//   CreditCard,
//   Layers,
//   BarChart3,
//   Settings,
//   LogOut,
//   Search,
//   Bell,
//   Plus,
//   UserPlus,
//   TrendingUp,
//   MoreHorizontal,
//   CheckCircle2,
//   AlertTriangle,
// } from "lucide-react";

// import { Client, Invoice } from "@/types/database";
// import { logout } from "@/actions/auth";
// import { NewClientModal } from "./add-client-modal";
// import { CreateInvoiceModal } from "./create-invoice-modal";

// interface DashboardProps {
//   user: { name: string; role: string; email: string };
//   initialClients: Client[];
//   initialInvoices: Invoice[];
// }

// export default function DashboardClientView({
//   user,
//   initialClients,
//   initialInvoices,
// }: DashboardProps) {
//   const router = useRouter();
//   const [isClientModalOpen, setIsClientModalOpen] = useState(false);
//   const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);

//   // --- Dynamic Financial Calculations from Supabase Invoices ---
//   const netRevenue = initialInvoices.reduce(
//     (sum, inv) => sum + Number(inv.total),
//     0
//   );

//   const outstandingInvoices = initialInvoices.filter(
//     (inv) => inv.status === "pending"
//   );
//   const totalOutstanding = outstandingInvoices.reduce(
//     (sum, inv) => sum + Number(inv.total),
//     0
//   );

//   const paidInvoices = initialInvoices.filter((inv) => inv.status === "paid");
//   const totalCollected = paidInvoices.reduce(
//     (sum, inv) => sum + Number(inv.total),
//     0
//   );

//   // Overdue logic check
//   const today = new Date().toISOString().split("T")[0];
//   const overdueInvoices = initialInvoices.filter(
//     (inv) => inv.status === "pending" && inv.due_date < today
//   );
//   const totalOverdue = overdueInvoices.reduce(
//     (sum, inv) => sum + Number(inv.total),
//     0
//   );

//   // Collection rate math
//   const collectionRate =
//     netRevenue > 0 ? ((totalCollected / netRevenue) * 100).toFixed(1) : "100";

//   return (
//     <div className="flex min-h-screen bg-[#F9F7F4] text-[#1E2538] font-sans">
//       {/* LEFT SIDEBAR */}
//       <aside className="w-64 border-r border-[#E8E3DC] bg-[#F4F0EA] flex flex-col justify-between p-6">
//         <div className="space-y-8">
//           {/* Logo */}
//           <div className="flex items-center gap-3">
//             <div className="w-10 h-10 rounded-full bg-[#18223B] text-white flex items-center justify-center font-serif text-xl italic font-bold">
//               A
//             </div>
//             <div>
//               <h2 className="font-serif text-lg leading-tight font-semibold text-[#18223B]">
//                 Aurelius
//               </h2>
//               <p className="text-[10px] tracking-widest text-[#7C756B] uppercase font-bold">
//                 Premier Management
//               </p>
//             </div>
//           </div>

//           {/* Quick Action Button */}
//           <button
//             onClick={() => setIsInvoiceModalOpen(true)}
//             className="w-full py-3 bg-[#18223B] hover:bg-[#253252] text-white rounded-xl text-xs font-semibold tracking-wider flex items-center justify-center gap-2 shadow-sm transition-all"
//           >
//             <Plus className="w-4 h-4" /> CREATE INVOICE
//           </button>

//           {/* Nav Links */}
//           <nav className="space-y-1">
//             <a
//               href="#"
//               className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-[#E8E1D7] text-[#18223B] text-xs font-semibold"
//             >
//               <div className="flex items-center gap-3">
//                 <LayoutDashboard className="w-4 h-4" />
//                 <span>Dashboard</span>
//               </div>
//             </a>

//             <a
//               href="#"
//               className="flex items-center justify-between px-3 py-2.5 rounded-xl text-[#625B50] hover:bg-[#E8E1D7]/50 text-xs font-medium transition-all"
//             >
//               <div className="flex items-center gap-3">
//                 <FileText className="w-4 h-4" />
//                 <span>Invoices</span>
//               </div>
//               <span className="px-2 py-0.5 rounded-full bg-[#E3DDD3] text-[10px] font-mono font-bold text-[#18223B]">
//                 {initialInvoices.length}
//               </span>
//             </a>

//             <a
//               href="#"
//               className="flex items-center justify-between px-3 py-2.5 rounded-xl text-[#625B50] hover:bg-[#E8E1D7]/50 text-xs font-medium transition-all"
//             >
//               <div className="flex items-center gap-3">
//                 <Users className="w-4 h-4" />
//                 <span>Clients</span>
//               </div>
//               <span className="px-2 py-0.5 rounded-full bg-[#E3DDD3] text-[10px] font-mono font-bold text-[#18223B]">
//                 {initialClients.length}
//               </span>
//             </a>

//             <a
//               href="#"
//               className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-[#625B50] hover:bg-[#E8E1D7]/50 text-xs font-medium"
//             >
//               <CreditCard className="w-4 h-4" />
//               <span>Payments</span>
//             </a>

//             <a
//               href="#"
//               className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-[#625B50] hover:bg-[#E8E1D7]/50 text-xs font-medium"
//             >
//               <Layers className="w-4 h-4" />
//               <span>Templates</span>
//             </a>

//             <a
//               href="#"
//               className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-[#625B50] hover:bg-[#E8E1D7]/50 text-xs font-medium"
//             >
//               <BarChart3 className="w-4 h-4" />
//               <span>Reports</span>
//             </a>

//             <a
//               href="#"
//               className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-[#625B50] hover:bg-[#E8E1D7]/50 text-xs font-medium"
//             >
//               <Settings className="w-4 h-4" />
//               <span>Settings</span>
//             </a>
//           </nav>
//         </div>

//         {/* User Profile Box */}
//         <div className="p-3 bg-[#E8E1D7]/60 rounded-2xl flex items-center justify-between border border-[#DFD8CC]">
//           <div className="flex items-center gap-2.5">
//             <div className="relative w-8 h-8 rounded-full bg-[#18223B] text-white flex items-center justify-center font-bold text-xs">
//               {user.name.charAt(0)}
//               <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white" />
//             </div>
//             <div>
//               <p className="text-xs font-bold text-[#18223B] leading-tight">
//                 {user.name}
//               </p>
//               <p className="text-[10px] text-[#7C756B]">{user.role}</p>
//             </div>
//           </div>
//           <form action={logout}>
//             <button
//               type="submit"
//               className="p-1.5 text-[#7C756B] hover:text-[#18223B] transition-colors"
//             >
//               <LogOut className="w-4 h-4" />
//             </button>
//           </form>
//         </div>
//       </aside>

//       {/* MAIN CONTENT AREA */}
//       <main className="flex-1 flex flex-col">
//         {/* TOP BAR */}
//         <header className="px-8 py-5 flex items-center justify-between border-b border-[#E8E3DC]">
//           <div>
//             <span className="text-[10px] font-bold tracking-widest text-[#7C756B] uppercase">
//               PORTAL • DASHBOARD
//             </span>
//             <h1 className="text-2xl font-serif font-medium text-[#18223B]">
//               Dashboard
//             </h1>
//           </div>

//           {/* Search Bar & Actions */}
//           <div className="flex items-center gap-4">
//             <div className="relative w-80">
//               <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#7C756B]" />
//               <input
//                 type="text"
//                 placeholder="Search invoices, clients, or statements..."
//                 className="w-full pl-9 pr-4 py-2 bg-[#EFECE6] border border-[#E1DCD3] rounded-xl text-xs text-[#18223B] placeholder-[#8C857B] focus:outline-none focus:border-[#18223B]"
//               />
//             </div>

//             <button className="relative p-2.5 rounded-xl bg-[#EFECE6] border border-[#E1DCD3] text-[#18223B]">
//               <Bell className="w-4 h-4" />
//               <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500" />
//             </button>

//             <button
//               onClick={() => setIsInvoiceModalOpen(true)}
//               className="px-4 py-2.5 bg-[#18223B] hover:bg-[#253252] text-white rounded-xl text-xs font-semibold flex items-center gap-2 shadow-sm"
//             >
//               <Plus className="w-4 h-4" /> NEW INVOICE
//             </button>
//           </div>
//         </header>

//         {/* WORKSPACE BODY */}
//         <div className="p-8 space-y-6 max-w-7xl">
//           {/* Portfolio Overview Greeting Banner */}
//           <div className="p-6 bg-white rounded-2xl border border-[#E8E3DC] shadow-sm flex items-center justify-between">
//             <div>
//               <span className="text-[10px] font-bold tracking-widest text-[#7C756B] uppercase">
//                 PORTFOLIO OVERVIEW
//               </span>
//               <h2 className="text-3xl font-serif text-[#18223B] mt-0.5">
//                 Good morning, {user.name}.
//               </h2>
//               <p className="text-xs text-[#625B50] mt-1">
//                 Your treasury collection rate is sitting at{" "}
//                 <span className="font-bold text-emerald-700">
//                   {collectionRate}%
//                 </span>{" "}
//                 for the current period.
//               </p>
//             </div>

//             <div className="flex items-center gap-3">
//               <button
//                 onClick={() => setIsClientModalOpen(true)}
//                 className="px-4 py-2.5 bg-[#EFECE6] hover:bg-[#E3DDD3] border border-[#E1DCD3] text-[#18223B] rounded-xl text-xs font-semibold flex items-center gap-2 transition-all"
//               >
//                 <UserPlus className="w-4 h-4" /> NEW CLIENT
//               </button>
//               <button
//                 onClick={() => setIsInvoiceModalOpen(true)}
//                 className="px-4 py-2.5 bg-[#18223B] hover:bg-[#253252] text-white rounded-xl text-xs font-semibold flex items-center gap-2 shadow-sm"
//               >
//                 <Plus className="w-4 h-4" /> CREATE INVOICE
//               </button>
//             </div>
//           </div>

//           {/* 4 Stat Cards Row */}
//           <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
//             {/* Net Revenue Card */}
//             <div className="p-5 bg-white rounded-2xl border border-[#E8E3DC] shadow-sm flex flex-col justify-between">
//               <div className="flex items-center justify-between">
//                 <span className="text-[10px] font-bold tracking-widest text-[#7C756B] uppercase">
//                   NET REVENUE
//                 </span>
//                 <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
//                   <TrendingUp className="w-4 h-4" />
//                 </div>
//               </div>
//               <div className="mt-4">
//                 <h3 className="text-2xl font-serif text-[#18223B]">
//                   ${netRevenue.toLocaleString("en-US", { minimumFractionDigits: 2 })}
//                 </h3>
//                 <div className="flex items-center gap-1.5 mt-2 text-[11px]">
//                   <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-semibold font-mono">
//                     +12.5%
//                   </span>
//                   <span className="text-[#7C756B]">vs last month</span>
//                 </div>
//               </div>
//             </div>

//             {/* Outstanding Card */}
//             <div className="p-5 bg-white rounded-2xl border border-[#E8E3DC] shadow-sm flex flex-col justify-between">
//               <div className="flex items-center justify-between">
//                 <span className="text-[10px] font-bold tracking-widest text-[#7C756B] uppercase">
//                   OUTSTANDING
//                 </span>
//                 <div className="p-2 rounded-lg bg-amber-50 text-amber-600">
//                   <MoreHorizontal className="w-4 h-4" />
//                 </div>
//               </div>
//               <div className="mt-4">
//                 <h3 className="text-2xl font-serif text-[#18223B]">
//                   ${totalOutstanding.toLocaleString("en-US", { minimumFractionDigits: 2 })}
//                 </h3>
//                 <div className="flex items-center gap-1.5 mt-2 text-[11px]">
//                   <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 font-bold font-mono">
//                     {outstandingInvoices.length} PENDING
//                   </span>
//                   <span className="text-[#7C756B]">awaiting wire</span>
//                 </div>
//               </div>
//             </div>

//             {/* Collected Card */}
//             <div className="p-5 bg-white rounded-2xl border border-[#E8E3DC] shadow-sm flex flex-col justify-between">
//               <div className="flex items-center justify-between">
//                 <span className="text-[10px] font-bold tracking-widest text-[#7C756B] uppercase">
//                   COLLECTED
//                 </span>
//                 <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
//                   <CheckCircle2 className="w-4 h-4" />
//                 </div>
//               </div>
//               <div className="mt-4">
//                 <h3 className="text-2xl font-serif text-[#18223B]">
//                   ${totalCollected.toLocaleString("en-US", { minimumFractionDigits: 2 })}
//                 </h3>
//                 <div className="flex items-center gap-1.5 mt-2 text-[11px]">
//                   <span className="px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 font-bold font-mono">
//                     PAID
//                   </span>
//                   <span className="text-[#7C756B]">settled in account</span>
//                 </div>
//               </div>
//             </div>

//             {/* High Priority / Overdue Card */}
//             <div className="p-5 bg-white rounded-2xl border border-[#E8E3DC] shadow-sm flex flex-col justify-between">
//               <div className="flex items-center justify-between">
//                 <span className="text-[10px] font-bold tracking-widest text-[#7C756B] uppercase">
//                   HIGH PRIORITY
//                 </span>
//                 <div className="p-2 rounded-lg bg-rose-50 text-rose-600">
//                   <AlertTriangle className="w-4 h-4" />
//                 </div>
//               </div>
//               <div className="mt-4">
//                 <h3 className="text-2xl font-serif text-rose-700">
//                   ${totalOverdue.toLocaleString("en-US", { minimumFractionDigits: 2 })}
//                 </h3>
//                 <div className="flex items-center gap-1.5 mt-2 text-[11px]">
//                   <span className="px-1.5 py-0.5 rounded bg-rose-100 text-rose-800 font-bold font-mono">
//                     {overdueInvoices.length} OVERDUE
//                   </span>
//                   <span className="text-[#7C756B]">requires attention</span>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       </main>

//       {/* Modals */}
//       <NewClientModal
//         isOpen={isClientModalOpen}
//         onClose={() => setIsClientModalOpen(false)}
//         onClientCreated={() => router.refresh()}
//       />

//       <CreateInvoiceModal
//         isOpen={isInvoiceModalOpen}
//         onClose={() => setIsInvoiceModalOpen(false)}
//         clients={initialClients}
//         onInvoiceCreated={() => router.refresh()}
//       />
//     </div>
//   );
// }
import { LoginForm } from "@/components/auth/login-form";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen flex-col w-full">
      <div className="w-full ">
        <LoginForm />
      </div>
    </main>
  );
}