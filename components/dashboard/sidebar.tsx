"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import {
  BarChart3,
  Globe,
  LayoutDashboard,
  LineChart,
  Megaphone,
  Settings,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";

const NAV_ITEMS = [
  { icon: <LayoutDashboard size={18} />, label: "Dashboard",        href: "/dashboard" },
  { icon: <Megaphone size={18} />,       label: "Campaigns",        href: "/dashboard/campaigns" },
  { icon: <Users size={18} />,           label: "Leads",            href: "/dashboard/leads" },
  { icon: <BarChart3 size={18} />,       label: "Marketing Center", href: "/dashboard/marketing-center" },
  { icon: <LineChart size={18} />,       label: "Analytics",        href: "/dashboard/analytics" },
  { icon: <Globe size={18} />,           label: "Website Widgets",  href: "/dashboard/widgets" },
  { icon: <Settings size={18} />,        label: "Settings",         href: "/dashboard/settings" },
];

export function DashboardSidebar() {
  const pathname = usePathname();

  function isActive(href: string) {
    if (href === "/dashboard") return pathname === "/dashboard";
    return pathname.startsWith(href);
  }

  return (
    <aside className="sticky top-0 h-screen w-[280px] shrink-0 border-r border-[#D4AF37]/15 bg-black p-6">
      <div>
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#D4AF37] text-black">
          <Sparkles size={24} />
        </div>

        <h1 className="mt-5 text-2xl font-black leading-tight text-[#FAFAFA]">
          Client Acquisition Engine
        </h1>

        <p className="mt-2 text-sm text-zinc-400">
          Premium promotional growth system
        </p>
      </div>

      <nav className="mt-10 space-y-2">
        {NAV_ITEMS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition ${
              isActive(item.href)
                ? "bg-[#D4AF37] text-black"
                : "text-zinc-400 hover:bg-[#D4AF37]/10 hover:text-[#D4AF37]"
            }`}
          >
            {item.icon}
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="mt-10 rounded-3xl border border-[#D4AF37]/20 bg-[#D4AF37]/10 p-5">
        <div className="flex items-center gap-2 text-[#D4AF37]">
          <ShieldCheck size={18} />
          <p className="text-sm font-bold">Active Campaign Access</p>
        </div>

        <p className="mt-3 text-sm leading-6 text-zinc-400">
          Clients see only current active campaigns, promotions, and
          marketing materials.
        </p>
      </div>
    </aside>
  );
}
