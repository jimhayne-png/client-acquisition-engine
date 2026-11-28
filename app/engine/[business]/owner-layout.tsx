import Link from "next/link";
import { ownerPages } from "@/lib/engine/owner-pages";

export default function OwnerLayout({children, base, active}: {children: React.ReactNode; base: string; active: string}) {
 return <div className="eng-owner">
  <aside className="eng-sidebar">
   <nav aria-label="Dashboard menu">
    {ownerPages.map(([id, label]) => <Link key={id} href={id === "vouchers" ? base+"/vouchers/manage" : base+"/owner-"+id} aria-current={id === active ? "page" : undefined}>{label}</Link>)}
   </nav>
  </aside>
  <main className="eng-wrap eng-owner-main">{children}</main>
 </div>;
}
