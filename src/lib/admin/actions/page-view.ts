"use server";

import { headers } from "next/headers";
import { getAdminSession } from "../auth";

/** Darbību žurnāls: records which admin page was opened (and, on the first page of a visit, device / IP). Never throws. */
export async function logAdminPageView(path: string, title?: string) {
  try {
    const session = await getAdminSession();
    if (session.status !== "ok") return;
    const h = await headers();
    const ip = h.get("cf-connecting-ip") ?? h.get("x-nf-client-connection-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null;
    await session.supabase.rpc("audit_page_view", {
      p_path: String(path).slice(0, 300),
      p_title: title ? String(title).slice(0, 200) : null,
      p_ua: h.get("user-agent"),
      p_ip: ip,
      p_country: h.get("cf-ipcountry"),
    });
  } catch {
    /* logging must never break the admin */
  }
}
