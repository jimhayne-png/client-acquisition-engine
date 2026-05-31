import { CheckCircle2, Code2, MonitorSmartphone, Wifi } from "lucide-react";
import type { ReactNode } from "react";
import { WidgetEmbedPanel } from "./widget-embed-panel";

export default function WidgetsPage() {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_right,_rgba(212,175,55,0.16),_transparent_34%),linear-gradient(180deg,#111113_0%,#09090B_45%,#050506_100%)] p-8 text-[#FAFAFA]">
      {/* Header */}
      <div>
        <p className="text-sm font-bold uppercase tracking-[0.25em] text-[#D4AF37]">
          Embed — Website Integration
        </p>

        <h1 className="mt-4 text-6xl font-black tracking-tight">
          Website Widgets
        </h1>

        <p className="mt-5 max-w-3xl text-lg leading-8 text-zinc-300">
          Embed your active promotions on any business website. The widget
          updates automatically whenever campaigns rotate or offer settings
          change.
        </p>
      </div>

      {/* Status Cards */}
      <div className="mt-10 grid grid-cols-2 gap-6 lg:grid-cols-4">
        <StatusCard
          label="Active Widget"
          value="Live"
          badge="Status"
          icon={<Wifi />}
        />
        <StatusCard
          label="Current Campaigns"
          value="3"
          badge="Active"
          icon={<CheckCircle2 />}
        />
        <StatusCard
          label="Mobile Ready"
          value="Yes"
          badge="Verified"
          icon={<MonitorSmartphone />}
        />
        <StatusCard
          label="Embed Ready"
          value="Yes"
          badge="Verified"
          icon={<Code2 />}
        />
      </div>

      {/* Live preview + embed code (client component) */}
      <WidgetEmbedPanel />
    </div>
  );
}

function StatusCard({
  label,
  value,
  badge,
  icon,
}: {
  label: string;
  value: string;
  badge: string;
  icon: ReactNode;
}) {
  return (
    <div className="rounded-3xl border border-[#D4AF37]/15 bg-[#18181B]/95 p-6">
      <div className="flex items-center justify-between">
        <div className="rounded-2xl bg-[#D4AF37]/15 p-3 text-[#D4AF37]">
          {icon}
        </div>

        <span className="text-xs font-bold uppercase tracking-widest text-zinc-500">
          {badge}
        </span>
      </div>

      <p className="mt-6 text-4xl font-black text-[#D4AF37]">{value}</p>
      <p className="mt-2 text-zinc-300">{label}</p>
    </div>
  );
}
