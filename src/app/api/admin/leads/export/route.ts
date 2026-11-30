import { NextResponse, type NextRequest } from "next/server";
import { getAdminSession } from "@/lib/admin/auth";
import { toCsv } from "@/lib/admin/csv";
import { LEAD_COUNTRIES, LEAD_SEGMENTS, LEAD_STATUS, leadScore, type Lead } from "@/lib/admin/leads";
import { sanitizeSearch } from "@/lib/admin/server";

export async function GET(req: NextRequest) {
  const session = await getAdminSession();
  if (session.status !== "ok") return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const p = req.nextUrl.searchParams;
  const rows: Lead[] = [];
  for (let from = 0; from < 10000; from += 1000) {
    let q = session.supabase.from("leads").select("*");
    const country = p.get("country"), segment = p.get("segment"), status = p.get("status");
    if (country && LEAD_COUNTRIES[country]) q = q.eq("country", country);
    if (segment && LEAD_SEGMENTS[segment]) q = q.eq("segment", segment);
    if (status && LEAD_STATUS[status]) q = q.eq("status", status);
    const city = sanitizeSearch(p.get("city") ?? "");
    if (city) q = q.ilike("city", `%${city}%`);
    const s = sanitizeSearch(p.get("q") ?? "");
    if (s) q = q.or(`company.ilike.%${s}%,email.ilike.%${s}%,phone.ilike.%${s}%,description.ilike.%${s}%,city.ilike.%${s}%,notes.ilike.%${s}%`);
    if (p.get("fresh") === "1") q = q.gt("highlight_until", new Date().toISOString());
    const { data, error } = await q.order("country").order("segment_rank").order("priority").order("company").range(from, from + 999);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    rows.push(...((data ?? []) as Lead[]));
    if ((data ?? []).length < 1000) break;
  }
  const csv = toCsv(
    ["Valsts", "Pilsēta", "Uzņēmums", "Veids", "Vērtējums", "Prioritāte", "E-pasts", "Tālrunis", "Mājaslapa", "Adrese", "Reģ. nr.", "Kontaktpersona", "Apraksts", "Statuss", "Pēdējā saziņa", "Piezīmes"],
    rows.map((r) => [
      LEAD_COUNTRIES[r.country]?.name ?? r.country,
      r.city ?? "",
      r.company,
      LEAD_SEGMENTS[r.segment] ?? r.segment,
      String(leadScore(r).score),
      String(r.priority),
      r.email ?? "",
      r.phone ?? "",
      r.website ?? "",
      r.address ?? "",
      r.reg_no ?? "",
      r.contact_person ?? "",
      r.description ?? "",
      LEAD_STATUS[r.status]?.label ?? r.status,
      r.contacted_at ? new Date(r.contacted_at).toLocaleDateString("lv-LV") : "",
      r.notes ?? "",
    ]),
  );
  return new NextResponse(csv, {
    headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="potencialie-klienti-${new Date().toISOString().slice(0, 10)}.csv"` },
  });
}
