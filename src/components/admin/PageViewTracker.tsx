"use client";

import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { logAdminPageView } from "@/lib/admin/actions/page-view";

/** Sends one log entry per admin page opened (Darbību žurnāls). */
export function PageViewTracker() {
  const pathname = usePathname();
  const params = useSearchParams();
  const last = useRef<string>("");
  useEffect(() => {
    const qs = params?.toString();
    const path = qs ? `${pathname}?${qs}` : pathname;
    if (!path || path === last.current) return;
    last.current = path;
    // wait for the page title to update
    const id = window.setTimeout(() => void logAdminPageView(path, document.title.replace(/ · ELAMA admin$/, "")), 400);
    return () => window.clearTimeout(id);
  }, [pathname, params]);
  return null;
}
