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

export default function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <main className="min-h-screen bg-[#09090B] text-[#FAFAFA]">
      <div className="flex min-h-screen">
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
            <SidebarItem icon={<LayoutDashboard size={18} />} label="Dashboard" active />
            <SidebarItem icon={<Megaphone size={18} />} label="Campaigns" />
            <SidebarItem icon={<Users size={18} />} label="Leads" />
            <SidebarItem icon={<BarChart3 size={18} />} label="Marketing Center" />
            <SidebarItem icon={<LineChart size={18} />} label="Analytics" />
            <SidebarItem icon={<Globe size={18} />} label="Website Widgets" />
            <SidebarItem icon={<Settings size={18} />} label="Settings" />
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

        <section className="min-w-0 flex-1 bg-[#09090B]">
          {children}
        </section>
      </div>
    </main>
  );
}

function SidebarItem({
  icon,
  label,
  active = false,
}: {
  icon: ReactNode;
  label: string;
  active?: boolean;
}) {
  return (
    <div
      className={`flex cursor-pointer items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition ${
        active
          ? "bg-[#D4AF37] text-black"
          : "text-zinc-400 hover:bg-[#D4AF37]/10 hover:text-[#D4AF37]"
      }`}
    >
      {icon}
      {label}
    </div>
  );
}