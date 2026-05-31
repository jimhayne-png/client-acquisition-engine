export default function LandingPage() {
  return (
    <main className="min-h-screen bg-[#09090B] text-[#FAFAFA]">
      <section className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top,_rgba(212,175,55,0.2),_transparent_35%),#09090B] px-8">
        <div className="max-w-5xl text-center">
          <p className="text-sm font-bold uppercase tracking-[0.3em] text-[#D4AF37]">
            Professionally Managed Customer Acquisition
          </p>

          <h1 className="mt-6 text-7xl font-black leading-tight tracking-tight">
            Keep Your Business Active, Visible, and Growing
          </h1>

          <p className="mx-auto mt-8 max-w-3xl text-xl leading-9 text-zinc-400">
            The Intelligent Client Acquisition Engine helps local businesses
            attract new customers through professionally managed rotating
            promotional campaigns.
          </p>

          <div className="mt-10 flex items-center justify-center gap-5">
            <a
              href="/dashboard"
              className="rounded-2xl bg-[#D4AF37] px-8 py-5 text-lg font-black text-black transition hover:bg-[#FACC15]"
            >
              Enter Dashboard
            </a>

            <button className="rounded-2xl border border-[#D4AF37]/30 px-8 py-5 text-lg font-bold text-[#D4AF37] transition hover:bg-[#D4AF37]/10">
              View Platform
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}