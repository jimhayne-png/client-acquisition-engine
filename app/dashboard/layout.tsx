import type { ReactNode } from "react";
import { DashboardSidebar } from "@/components/dashboard/sidebar";

export default function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <main className="min-h-screen bg-[#09090B] text-[#FAFAFA]">
      <div className="flex min-h-screen">
        <DashboardSidebar />

        <section className="min-w-0 flex-1 bg-[#09090B]">
          {children}
        </section>
      </div>
    </main>
  );
}
