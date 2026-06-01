import type { ReactNode } from "react";
import {
  Clock,
  Download,
  Info,
  Mail,
  MessageSquare,
  Phone,
  TrendingUp,
  UserCheck,
  Users,
} from "lucide-react";

type LeadStatus = "new" | "contacted" | "booked" | "lost";

type Lead = {
  id: string;
  name: string;
  source: string;
  offer: string;
  contact: "Phone" | "Email" | "Text";
  date: string;
  status: LeadStatus;
};

const SAMPLE_LEADS: Lead[] = [
  // New
  {
    id: "1",
    name: "Maria Chen",
    source: "Holiday Offer",
    offer: "10% Off",
    contact: "Phone",
    date: "May 29",
    status: "new",
  },
  {
    id: "2",
    name: "James Torres",
    source: "Website Widget",
    offer: "Bring a Friend — Each Save 20%",
    contact: "Email",
    date: "May 30",
    status: "new",
  },
  {
    id: "3",
    name: "Patricia Moore",
    source: "Evergreen Offer",
    offer: "$10 Off",
    contact: "Text",
    date: "May 31",
    status: "new",
  },
  // Contacted
  {
    id: "4",
    name: "David Kim",
    source: "Appreciation Offer",
    offer: "10% Off",
    contact: "Phone",
    date: "May 27",
    status: "contacted",
  },
  {
    id: "5",
    name: "Sandra Lee",
    source: "Holiday Offer",
    offer: "15% Off",
    contact: "Email",
    date: "May 25",
    status: "contacted",
  },
  // Booked
  {
    id: "6",
    name: "Robert Johnson",
    source: "Evergreen Offer",
    offer: "$10 Off",
    contact: "Phone",
    date: "May 20",
    status: "booked",
  },
  {
    id: "7",
    name: "Emily Davis",
    source: "Website Widget",
    offer: "10% Off",
    contact: "Text",
    date: "May 22",
    status: "booked",
  },
  // Lost / Not Ready
  {
    id: "8",
    name: "Michael Brown",
    source: "Holiday Offer",
    offer: "No Discount",
    contact: "Email",
    date: "May 18",
    status: "lost",
  },
  {
    id: "9",
    name: "Karen Wilson",
    source: "Appreciation Offer",
    offer: "10% Off",
    contact: "Phone",
    date: "May 15",
    status: "lost",
  },
];

type ColumnConfig = {
  id: LeadStatus;
  label: string;
  accentBg: string;
  countColor: string;
};

const COLUMNS: ColumnConfig[] = [
  {
    id: "new",
    label: "New",
    accentBg: "bg-[#D4AF37]",
    countColor: "text-[#D4AF37]",
  },
  {
    id: "contacted",
    label: "Contacted",
    accentBg: "bg-amber-400",
    countColor: "text-amber-400",
  },
  {
    id: "booked",
    label: "Booked",
    accentBg: "bg-emerald-400",
    countColor: "text-emerald-400",
  },
  {
    id: "lost",
    label: "Lost / Not Ready",
    accentBg: "bg-zinc-500",
    countColor: "text-zinc-500",
  },
];

const newCount = SAMPLE_LEADS.filter((l) => l.status === "new").length;
const contactedCount = SAMPLE_LEADS.filter(
  (l) => l.status === "contacted",
).length;
const bookedCount = SAMPLE_LEADS.filter((l) => l.status === "booked").length;
const conversionRate = Math.round(
  (bookedCount / SAMPLE_LEADS.length) * 100,
);

export default function LeadsPage() {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_right,_rgba(212,175,55,0.16),_transparent_34%),linear-gradient(180deg,#111113_0%,#09090B_45%,#050506_100%)] p-8 text-[#FAFAFA]">
      {/* Header */}
      <div className="flex items-start justify-between gap-8">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.25em] text-[#D4AF37]">
            CRM — Customer Relationship Management
          </p>

          <h1 className="mt-4 text-6xl font-black tracking-tight">Leads</h1>

          <p className="mt-5 max-w-3xl text-lg leading-8 text-zinc-300">
            Track new customer interest generated from active promotions and
            website widgets.
          </p>
        </div>

        <button className="flex shrink-0 items-center gap-2 rounded-2xl border border-[#D4AF37]/30 bg-[#D4AF37]/10 px-5 py-3 text-sm font-black text-[#D4AF37] transition hover:bg-[#D4AF37]/20">
          <Download size={16} />
          Export Leads
        </button>
      </div>

      {/* Summary Cards */}
      <div className="mt-10 grid grid-cols-2 gap-6 lg:grid-cols-4">
        <SummaryCard
          label="New Leads"
          value={String(newCount)}
          icon={<Users />}
        />
        <SummaryCard
          label="Contacted"
          value={String(contactedCount)}
          icon={<Clock />}
        />
        <SummaryCard
          label="Booked"
          value={String(bookedCount)}
          icon={<UserCheck />}
        />
        <SummaryCard
          label="Conversion Rate"
          value={`${conversionRate}%`}
          icon={<TrendingUp />}
        />
      </div>

      {/* Notice */}
      <div className="mt-6 flex items-center gap-3 rounded-2xl border border-[#D4AF37]/15 bg-[#D4AF37]/5 px-5 py-3">
        <Info size={14} className="shrink-0 text-[#D4AF37]" />
        <p className="text-xs font-semibold text-zinc-400">
          Showing sample data. Lead capture connection coming soon — leads from
          your widget and campaigns will appear here automatically.
        </p>
      </div>

      {/* Pipeline */}
      <div className="mt-8 overflow-x-auto pb-4">
        <div className="grid min-w-[860px] grid-cols-4 gap-5 lg:min-w-0">
          {COLUMNS.map((col) => {
            const leads = SAMPLE_LEADS.filter((l) => l.status === col.id);
            return (
              <PipelineColumn key={col.id} column={col} leads={leads} />
            );
          })}
        </div>
      </div>
    </div>
  );
}

function PipelineColumn({
  column,
  leads,
}: {
  column: ColumnConfig;
  leads: Lead[];
}) {
  return (
    <div className="overflow-hidden rounded-3xl border border-white/[0.06] bg-[#18181B]/80">
      <div className={`h-1 w-full ${column.accentBg}`} />

      <div className="p-5">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-black uppercase tracking-[0.2em] text-zinc-400">
            {column.label}
          </h3>
          <span className={`text-2xl font-black ${column.countColor}`}>
            {leads.length}
          </span>
        </div>

        <div className="mt-4 space-y-3">
          {leads.map((lead) => (
            <LeadCard key={lead.id} lead={lead} />
          ))}
        </div>
      </div>
    </div>
  );
}

function LeadCard({ lead }: { lead: Lead }) {
  return (
    <div className="rounded-2xl border border-white/[0.06] bg-black/40 p-4 transition hover:border-[#D4AF37]/20">
      <div className="flex items-start justify-between gap-2">
        <p className="font-black leading-tight text-[#FAFAFA]">{lead.name}</p>
        <span className="shrink-0 text-xs text-zinc-600">{lead.date}</span>
      </div>

      <div className="mt-2.5">
        <span
          className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-bold ${sourceBadgeClass(lead.source)}`}
        >
          {lead.source}
        </span>
      </div>

      <p className="mt-2.5 text-xs leading-5 text-zinc-400">
        <span className="font-semibold text-zinc-500">Offer: </span>
        {lead.offer}
      </p>

      <div className="mt-3 flex items-center gap-1.5">
        <ContactIcon method={lead.contact} />
        <span className="text-xs text-zinc-500">{lead.contact}</span>
      </div>
    </div>
  );
}

function sourceBadgeClass(source: string): string {
  switch (source) {
    case "Holiday Offer":
      return "bg-[#D4AF37]/15 text-[#FACC15] border-[#D4AF37]/30";
    case "Evergreen Offer":
      return "bg-emerald-500/15 text-emerald-400 border-emerald-500/30";
    case "Appreciation Offer":
      return "bg-violet-500/15 text-violet-400 border-violet-500/30";
    default:
      return "bg-sky-500/15 text-sky-400 border-sky-500/30";
  }
}

function ContactIcon({ method }: { method: string }) {
  if (method === "Phone")
    return <Phone size={11} className="shrink-0 text-zinc-500" />;
  if (method === "Email")
    return <Mail size={11} className="shrink-0 text-zinc-500" />;
  return <MessageSquare size={11} className="shrink-0 text-zinc-500" />;
}

function SummaryCard({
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
