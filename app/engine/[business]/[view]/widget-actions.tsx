import Link from "next/link";

export default function WidgetActions({ base, google }: { base: string; google: string }) {
  return <nav className="eng-widget-actions" aria-label="More ways to connect">
    <Link className="eng-button" href={base + "/guest#vip"} target="_blank" rel="noopener noreferrer">Join the VIP Club</Link>
    <a className="eng-button secondary" href={google || base + "/guest#reviews"} target="_blank" rel="noopener noreferrer">Leave a review</a>
    <Link className="eng-button secondary" href={base + "/guest#refer"} target="_blank" rel="noopener noreferrer">Refer a friend</Link>
  </nav>;
}
