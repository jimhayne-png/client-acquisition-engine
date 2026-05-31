import { ArrowUpRight, Bell, Building2, KeyRound, Palette } from "lucide-react";
import type { ReactNode } from "react";

export default function SettingsPage() {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_right,_rgba(212,175,55,0.16),_transparent_34%),linear-gradient(180deg,#111113_0%,#09090B_45%,#050506_100%)] p-8 text-[#FAFAFA]">
      <div>
        <p className="text-sm font-bold uppercase tracking-[0.25em] text-[#D4AF37]">
          Configuration — Account & Preferences
        </p>

        <h1 className="mt-4 text-6xl font-black tracking-tight">Settings</h1>

        <p className="mt-5 max-w-3xl text-lg leading-8 text-zinc-300">
          Manage your business profile, notification preferences, integrations,
          and account security in one place.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-2 gap-6 lg:grid-cols-4">
        <StatCard label="Business Profile"     value="—" icon={<Building2 />} />
        <StatCard label="Integrations"         value="—" icon={<KeyRound />} />
        <StatCard label="Notifications"        value="—" icon={<Bell />} />
        <StatCard label="Brand Settings"       value="—" icon={<Palette />} />
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <PlaceholderCard
          title="Business Profile"
          description="Update your business name, logo, contact details, and service category information."
          badge="Ready for buildout"
        />

        <PlaceholderCard
          title="Integrations & API Keys"
          description="Connect third-party services like Twilio for SMS, SendGrid for email, and Google Business."
          badge="Ready for buildout"
        />

        <PlaceholderCard
          title="Notification Preferences"
          description="Control when and how you receive alerts for new leads, campaign changes, and system updates."
          badge="Coming soon"
        />

        <PlaceholderCard
          title="Brand & Theme"
          description="Customize colors and styling for client-facing widgets and promotional materials."
          badge="Coming soon"
        />
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: ReactNode;
}) {
  return (
    <div className="rounded-3xl border border-[#D4AF37]/15 bg-[#18181B]/95 p-6">
      <div className="flex items-center justify-between">
        <div className="rounded-2xl bg-[#D4AF37]/15 p-3 text-[#D4AF37]">
          {icon}
        </div>

        <span className="text-xs font-bold uppercase tracking-widest text-zinc-500">
          Total
        </span>
      </div>

      <p className="mt-6 text-4xl font-black text-[#FAFAFA]">{value}</p>
      <p className="mt-2 text-zinc-300">{label}</p>
    </div>
  );
}

function PlaceholderCard({
  title,
  description,
  badge,
}: {
  title: string;
  description: string;
  badge: string;
}) {
  return (
    <div className="rounded-3xl border border-[#D4AF37]/15 bg-[#18181B]/95 p-6 transition hover:border-[#D4AF37]/40">
      <div className="flex items-start justify-between gap-4">
        <h3 className="text-2xl font-black text-[#FAFAFA]">{title}</h3>

        <span className="shrink-0 rounded-full border border-[#D4AF37]/30 bg-[#D4AF37]/10 px-3 py-1 text-xs font-black uppercase tracking-wide text-[#D4AF37]">
          {badge}
        </span>
      </div>

      <p className="mt-4 leading-7 text-zinc-300">{description}</p>

      <button className="mt-6 flex items-center gap-2 text-sm font-bold text-[#D4AF37]">
        Learn more
        <ArrowUpRight size={16} />
      </button>
    </div>
  );
}
