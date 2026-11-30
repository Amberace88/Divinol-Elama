import { Target } from "lucide-react";
import { requireAdmin } from "@/lib/admin/auth";
import { LEAD_COUNTRIES, LEAD_SEGMENTS, LEAD_STATUS, type Lead } from "@/lib/admin/leads";
import { sp, spEnum, spInt, withParams, type SP } from "@/lib/admin/params";
import { errorMessage, sanitizeSearch } from "@/lib/admin/server";
import { FilterBar } from "@/components/admin/FilterBar";
import { AddLeadButton, LeadList } from "@/components/admin/leads/LeadList";
import { EmptyState, ErrorNote, PageHeader, Pagination } from "@/components/admin/ui";
import { cn } from "@/lib/utils";

export const metadata = { title: "Potenciālie klienti" };
export const dynamic = "force-dynamic";

const PAGE = 50;

export default async function LeadsPage({ searchParams }: { searchParams: Promise<SP> }) {
  const params = await searchParams;
  const country = spEnum(params, "country", Object.keys(LEAD_COUNTRIES), null);
  const segment = spEnum(params, "segment", Object.keys(LEAD_SEGMENTS), null);
  const status = spEnum(params, "status", Object.keys(LEAD_STATUS), null);
  const city = sanitizeSearch(sp(params, "city"));
  const q = sanitizeSearch(sp(params, "q"));
  const page = spInt(params, "page", 1);
  const { supabase } = await requireAdmin();

  let query = supabase.from("leads").select("*", { count: "exact" });
  if (country) query = query.eq("country", country);
  if (segment) query = query.eq("segment", segment);
  if (status) query = query.eq("status", status);
  if (city) query = query.ilike("city", `%${city}%`);
  if (q) query = query.or(`company.ilike.%${q}%,email.ilike.%${q}%,phone.ilike.%${q}%,description.ilike.%${q}%,city.ilike.%${q}%,notes.ilike.%${q}%`);
  const from = (page - 1) * PAGE;
  const [{ data, count, error }, stats] = await Promise.all([
    query.order("country").order("city", { nullsFirst: false }).order("priority").order("company").range(from, from + PAGE - 1),
    supabase.from("leads").select("country, status").limit(10000),
  ]);
  const rows = (data ?? []) as Lead[];
  const all = (stats.data ?? []) as { country: string; status: string }[];
  const byCountry = new Map<string, number>();
  for (const r of all) byCountry.set(r.country, (byCountry.get(r.country) ?? 0) + 1);
  const worked = all.filter((r) => r.status !== "new").length;
  const clients = all.filter((r) => r.status === "client").length;
  const hasFilters = Boolean(country || segment || status || q || city);

  return (
    <>
      <PageHeader
        title="Potenciālie klienti"
        actions={<AddLeadButton defaultCountry={country ?? "LV"} />}
        description="Vairumtirgotāji, auto preču veikali, servisi un tehnikas uzņēmumi Eiropā, kuriem piedāvāt Divinol produktus. Kontakti no publiskiem uzņēmumu avotiem — pirms sūtīšanas ieteicams pārbaudīt."
      />

      <div className="mb-4 grid gap-3 sm:grid-cols-4">
        <Kpi label="Kontakti kopā" value={all.length} />
        <Kpi label="Valstis" value={byCountry.size} />
        <Kpi label="Sazināti / apstrādāti" value={worked} />
        <Kpi label="Kļuvuši par klientiem" value={clients} accent />
      </div>

      <div className="mb-4 flex flex-wrap gap-1.5">
        <a href={`/admin/leads${withParams(params, { country: null, page: null })}`} className={chip(!country)}>
          Visas valstis <b>{all.length}</b>
        </a>
        {Object.entries(LEAD_COUNTRIES)
          .filter(([c]) => byCountry.has(c))
          .map(([c, v]) => (
            <a key={c} href={`/admin/leads${withParams(params, { country: c, page: null })}`} className={chip(country === c)}>
              {v.flag} {v.name} <b>{byCountry.get(c)}</b>
            </a>
          ))}
      </div>

      <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-card">
        <FilterBar
          values={{ q, city, segment: segment ?? "", status: status ?? "", country: country ?? "" }}
          fields={[
            { type: "search", name: "q", placeholder: "Uzņēmums, e-pasts, tālrunis, piezīmes…" },
            { type: "select", name: "country", label: "Visas valstis", options: Object.entries(LEAD_COUNTRIES).map(([value, v]) => ({ value, label: `${v.flag} ${v.name}` })) },
            { type: "search", name: "city", placeholder: "Pilsēta" },
            { type: "select", name: "segment", label: "Visi veidi", options: Object.entries(LEAD_SEGMENTS).map(([value, label]) => ({ value, label })) },
            { type: "select", name: "status", label: "Visi statusi", options: Object.entries(LEAD_STATUS).map(([value, v]) => ({ value, label: v.label })) },
          ]}
        />
        {error ? (
          <div className="p-5">
            <ErrorNote message={errorMessage(error)} />
          </div>
        ) : rows.length === 0 ? (
          <EmptyState icon={Target} title={hasFilters ? "Nekas netika atrasts" : "Kontaktu vēl nav"} description={hasFilters ? "Mēģiniet mainīt filtrus." : "Pievienojiet pirmo potenciālo klientu."} />
        ) : (
          <>
            <LeadList rows={rows} />
            <Pagination page={page} total={count ?? 0} pageSize={PAGE} href={(p) => `/admin/leads${withParams(params, { page: p === 1 ? null : p })}`} />
          </>
        )}
      </div>
    </>
  );
}

const chip = (on: boolean) =>
  cn(
    "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12.5px] font-semibold ring-1 transition",
    on ? "bg-navy-700 text-white ring-navy-700" : "bg-white text-ink ring-line hover:ring-navy-300",
  );

function Kpi({ label, value, accent }: { label: string; value: number; accent?: boolean }) {
  return (
    <div className="rounded-2xl border border-line bg-white p-4 shadow-card">
      <p className="text-[11px] font-bold uppercase tracking-wide text-muted">{label}</p>
      <p className={cn("mt-1 text-[24px] font-extrabold tabular-nums", accent ? "text-emerald-600" : "text-ink")}>{value}</p>
    </div>
  );
}
