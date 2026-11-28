import Link from "next/link";
import "./engine.css";
export const metadata={title:"Client Acquisition Engine",description:"Website offers, VIP membership and staff contests for local businesses."};
export default function EngineLayout({children}:{children:React.ReactNode}){
 return <div className="eng"><header className="eng-top"><Link href="/engine">Client Acquisition Engine</Link></header>{children}</div>;
}
