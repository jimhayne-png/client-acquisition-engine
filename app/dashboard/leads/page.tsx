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
import { supabaseAdmin } from "@/lib/supabase/server";
import { OFFER_LABELS } from "@/lib/promotions/offer-options";

export const dynamic = "force-dynamic";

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

type DbLead = {
  id: string;
  customer_name: string | null;
  source: string | null;
  offer_key: string | null;
  status: string | null;
  notes: string | null;
  created_at: string;
};

const VALID_STATUSES: LeadStatus[] = ["new", "contacted", "booked", "lost"];

function parseContactMethod(notes: string | null): "Phone" | "Email" | "Text" {
  if (!notes) return "Phone";
  if (notes.includes("Email")) return "Email";
  if (notes.includes("Text")) return "Text";
  return "Phone";
}

function formatLeadDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

async function fetchLeads(): Promise<Lead[]> {
  const { data, error } = await supabaseAdmin
    .from("ncae_leads")
    .select("id, customer_name, source, offer_key, status, notes, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("[LeadsPage] fetch error:", error.message);
    return [];
  }

  return (data as DbLead[]).map((row): Lead => ({
    id: row.id,
    name: row.customer_name ?? "Unknown",
    source: row.source ?? "Widget",
    offer:
      OFFER_LABELS[row.offer_key ?? ""] ??
      row.offer_key ??
      "—",
    contact: parseContactMethod(row.notes),
    date: formatLeadDate(row.created_at),
    status: VALID_STATUSES.includes(row.status as LeadStatus)
      ? (row.status as LeadStatus)
      : "new",
  }));
}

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

export default async function LeadsPage() {
  const leads = await fetchLeads();

  const newCount = leads.filter((l) => l.status === "new").length;
  const contactedCount = leads.filter((l) => l.status === "contacted").length;
  const bookedCount = leads.filter((l) => l.status === "booked").length;
  const conversionRate =
    leads.length > 0 ? Math.round((bookedCount / leads.length) * 100) : 0;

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
          value={leads.length > 0 ? `${conversionRate}%` : "—"}
          icon={<TrendingUp />}
        />
      </div>

      {/* Notice — shown when no leads exist yet */}
      {leads.length === 0 && (
        <div className="mt-6 flex items-center gap-3 rounded-2xl border border-[#D4AF37]/15 bg-[#D4AF37]/5 px-5 py-3">
          <Info size={14} className="shrink-0 text-[#D4AF37]" />
          <p className="text-xs font-semibold text-zinc-400">
            No leads yet. When visitors claim an offer on your widget, they will
            appear here automatically.
          </p>
        </div>
      )}

      {/* Pipeline */}
      <div className="mt-8 overflow-x-auto pb-4">
        <div className="grid min-w-[860px] grid-cols-4 gap-5 lg:min-w-0">
          {COLUMNS.map((col) => {
            const colLeads = leads.filter((l) => l.status === col.id);
            return (
              <PipelineColumn key={col.id} column={col} leads={colLeads} />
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
          {leads.length === 0 ? (
            <p className="rounded-2xl border border-white/[0.04] bg-black/20 px-4 py-5 text-center text-xs text-zinc-600">
              No leads
            </p>
          ) : (
            leads.map((lead) => <LeadCard key={lead.id} lead={lead} />)
          )}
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
    case "Early Bird Offer":
      return "bg-sky-500/15 text-sky-400 border-sky-500/30";
    default:
      return "bg-zinc-500/15 text-zinc-400 border-zinc-500/30";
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
