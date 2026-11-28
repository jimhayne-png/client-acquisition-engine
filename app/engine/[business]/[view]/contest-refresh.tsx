"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function ContestRefresh() {
  const router = useRouter();

  useEffect(() => {
    const timer = window.setInterval(() => router.refresh(), 15 * 60 * 1000);
    return () => window.clearInterval(timer);
  }, [router]);

  return null;
}
