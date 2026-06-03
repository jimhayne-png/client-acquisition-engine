import {
  ArrowUpRight,
  BarChart3,
  CalendarDays,
  Database,
  HeartHandshake,
  Megaphone,
  Tag,
  Users,
} from "lucide-react";
import type { ReactNode } from "react";

import { PromotionControlCenter } from "@/components/promotions/promotion-control-center";
import { supabaseAdmin } from "@/lib/supabase/server";

type BusinessRecord = {
  id: string;
  business_name: string;
  email: string | null;
  timezone: string;
  status: string;
};

type BusinessOfferSettingsRecord = {
  business_id: string;
  holiday_offer_key: string | null;
  evergreen_offer_key: string | null;
  appreciation_offer_key: string | null;
};

async function getBusinesses(): Promise<BusinessRecord[]> {
  const { data, error } = await supabaseAdmin
    .from("businesses")
    .select("id, business_name, email, timezone, status")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Supabase businesses query failed:", error);
    return [];
  }

  return data ?? [];
}

async function getBusinessOfferSettings(
  businessId?: string,
): Promise<BusinessOfferSettingsRecord | null> {
  if (!businessId) {
    return null;
  }

  const { data, error } = await supabaseAdmin
    .from("business_offer_settings")
    .select(
      "business_id, holiday_offer_key, evergreen_offer_key, appreciation_offer_key",
    )
    .eq("business_id", businessId)
    .maybeSingle();

  if (error) {
 console.warn("Business offer settings unavailable. Using defaults.");
    return null;
  }

  return data;
}

export default async function DashboardPage() {
  const businesses = await getBusinesses();

  const primaryBusiness = businesses[0];

  const offerSettings = await getBusinessOfferSettings(primaryBusiness?.id);

  const holidayOfferKey = offerSettings?.holiday_offer_key ?? "percent_10";
  const evergreenOfferKey = offerSettings?.evergreen_offer_key ?? "dollars_10";
  const appreciationOfferKey =
    offerSettings?.appreciation_offer_key ?? "percent_10";

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_right,_rgba(212,175,55,0.16),_transparent_34%),linear-gradient(180deg,#111113_0%,#09090B_45%,#050506_100%)] p-8 text-[#FAFAFA]">
      <div className="flex items-start justify-between gap-8">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.25em] text-[#D4AF37]">
            Core Platform — $97/month
          </p>

          <h2 className="mt-4 max-w-5xl text-6xl font-black leading-tight tracking-tight text-[#FAFAFA]">
            Professionally Managed Customer Acquisition
          </h2>

          <p className="mt-5 max-w-3xl text-lg leading-8 text-zinc-300">
            A premium promotional growth engine that keeps local businesses
            visible, seasonal, active, and consistently attracting new customers.
          </p>
        </div>

        <button className="rounded-2xl bg-[#D4AF37] px-6 py-4 font-black text-black shadow-[0_0_30px_rgba(212,175,55,0.22)] transition hover:bg-[#FACC15]">
          Activate Campaign
        </button>
      </div>

      <div className="mt-10 grid grid-cols-4 gap-5">
        <DashboardCard
          icon={<Users />}
          title="Businesses Connected"
          value={String(businesses.length)}
        />

        <DashboardCard
          icon={<Megaphone />}
          title="Live Campaigns"
          value="6"
        />

        <DashboardCard
          icon={<Tag />}
          title="Offer Claim Activity"
          value="21"
        />

        <DashboardCard
          icon={<BarChart3 />}
          title="Conversion Rate"
          value="67%"
        />
      </div>

      <div className="mt-10">
        <PromotionControlCenter
          businessId={primaryBusiness?.id}
          businessName={
            primaryBusiness?.business_name ?? "Client Acquisition Engine Demo"
          }
          timezone={primaryBusiness?.timezone ?? "America/Los_Angeles"}
          initialHolidayOfferKey={holidayOfferKey}
          initialEvergreenOfferKey={evergreenOfferKey}
          initialAppreciationOfferKey={appreciationOfferKey}
        />
      </div>

      <div className="mt-10 rounded-3xl border border-[#D4AF37]/15 bg-[#18181B]/95 p-6">
        <div className="flex items-center gap-3">
          <div className="rounded-2xl bg-[#D4AF37]/15 p-3 text-[#D4AF37]">
            <Database size={24} />
          </div>

          <div>
            <h3 className="text-2xl font-black text-[#FAFAFA]">
              Supabase Connection Test
            </h3>

            <p className="mt-1 text-zinc-300">
              Connected to the businesses table. Current records:{" "}
              {businesses.length}
            </p>
          </div>
        </div>

        <div className="mt-6 overflow-hidden rounded-2xl border border-white/5">
          {businesses.length === 0 ? (
            <div className="bg-black/40 p-5 text-sm text-zinc-300">
              No businesses have been added yet. The database connection is
              working if this page loaded without an error.
            </div>
          ) : (
            businesses.map((business) => (
              <div
                key={business.id}
                className="grid grid-cols-4 gap-4 border-b border-white/5 bg-black/40 p-4 text-sm last:border-b-0"
              >
                <div className="font-bold text-zinc-100">
                  {business.business_name}
                </div>

                <div className="text-zinc-300">
                  {business.email ?? "No email"}
                </div>

                <div className="text-zinc-300">{business.timezone}</div>

                <div className="font-bold text-[#D4AF37]">
                  {business.status}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="mt-10 grid grid-cols-2 gap-6">
        <CampaignCard
          icon={<CalendarDays />}
          title="Holiday Promotion Stream"
          description="Seasonal promotional rhythm that keeps the business website active and timely."
          status="ACTIVE"
        />

        <CampaignCard
          icon={<Megaphone />}
          title="Smart Evergreen Stream"
          description="Time-aware center-slot promotion system for daily conversion and offer timing."
          status="REQUIRED"
        />

        <CampaignCard
          icon={<HeartHandshake />}
          title="Appreciation Stream"
          description="Community-targeted acquisition campaigns rotating weekly to attract new customers."
          status="WEEKLY"
        />

        <CampaignCard
          icon={<Tag />}
          title="Introductory Offer Controls"
          description="Adjust introductory offer strength per acquisition stream without pausing the system."
          status="LOCKED"
        />
      </div>

      <div className="mt-10 grid grid-cols-3 gap-6">
        <Panel
          title="CRM (Customer Relationship Management)"
          subtitle="Capture → Organize → Follow Up → Convert"
        >
          {["New Opportunities", "Contacted", "Booked", "Converted"].map(
            (item) => (
              <MiniRow key={item} label={item} />
            ),
          )}
        </Panel>

        <Panel
          title="Website Promotion System"
          subtitle="Promotional acquisition offers embedded into the client's website — rotating automatically."
        >
          <div className="rounded-2xl border border-[#D4AF37]/15 bg-black/45 p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-bold text-[#FAFAFA]">
                  Holiday | Evergreen | Appreciation
                </p>

                <p className="mt-1 text-sm text-zinc-400">
                  Required Three-Stream Widget
                </p>
              </div>

              <ArrowUpRight className="text-[#D4AF37]" />
            </div>
          </div>
        </Panel>

        <Panel
          title="Marketing Center"
          subtitle="Current flyers, emails, social posts, and website promotions."
        >
          {[
            "Facebook Campaign",
            "Social Graphics",
            "Email Template",
            "Website Promotion",
          ].map((item) => (
            <MiniRow key={item} label={item} />
          ))}
        </Panel>
      </div>
    </div>
  );
}

function DashboardCard({
  icon,
  title,
  value,
}: {
  icon: ReactNode;
  title: string;
  value: string;
}) {
  return (
    <div className="rounded-3xl border border-[#D4AF37]/15 bg-[#18181B]/95 p-6 shadow-[0_0_40px_rgba(212,175,55,0.05)]">
      <div className="flex items-center justify-between">
        <div className="rounded-2xl bg-[#D4AF37]/15 p-3 text-[#D4AF37]">
          {icon}
        </div>

        <span className="text-xs font-bold uppercase tracking-widest text-zinc-500">
          Live
        </span>
      </div>

      <p className="mt-6 text-4xl font-black text-[#FAFAFA]">{value}</p>

      <p className="mt-2 text-zinc-300">{title}</p>
    </div>
  );
}

function CampaignCard({
  icon,
  title,
  description,
  status,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  status: string;
}) {
  return (
    <div className="rounded-3xl border border-[#D4AF37]/15 bg-[#18181B]/95 p-6 transition hover:border-[#D4AF37]/50 hover:shadow-[0_0_45px_rgba(212,175,55,0.08)]">
      <div className="flex items-start justify-between">
        <div className="rounded-2xl bg-[#D4AF37]/15 p-3 text-[#D4AF37]">
          {icon}
        </div>

        <span className="rounded-full border border-[#D4AF37]/30 bg-[#D4AF37]/10 px-3 py-1 text-xs font-black tracking-wide text-[#D4AF37]">
          {status}
        </span>
      </div>

      <h3 className="mt-6 text-2xl font-black text-[#FAFAFA]">{title}</h3>

      <p className="mt-3 leading-7 text-zinc-300">{description}</p>

      <button className="mt-6 flex items-center gap-2 text-sm font-bold text-[#D4AF37]">
        View Details
        <ArrowUpRight size={16} />
      </button>
    </div>
  );
}

function Panel({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <div className="rounded-3xl border border-[#D4AF37]/15 bg-[#18181B]/95 p-6">
      <h3 className="text-2xl font-black text-[#FAFAFA]">{title}</h3>

      <p className="mt-3 min-h-[56px] text-zinc-300">{subtitle}</p>

      <div className="mt-6 space-y-3">{children}</div>
    </div>
  );
}

function MiniRow({ label }: { label: string }) {
  return (
    <div className="rounded-2xl border border-white/5 bg-black/45 px-4 py-3 text-sm font-semibold text-zinc-200">
      {label}
    </div>
  );
}
