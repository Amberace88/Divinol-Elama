import { Target } from "lucide-react";
import { requireAdmin } from "@/lib/admin/auth";
import { LEAD_COUNTRIES, LEAD_SEGMENTS, LEAD_STATUS, type Lead } from "@/lib/admin/leads";
import { sp, spEnum, spInt, withParams, type SP } from "@/lib/admin/params";
import { errorMessage, sanitizeSearch } from "@/lib/admin/server";
import { FilterBar } from "@/components/admin/FilterBar";
import { AddLeadButton, LeadList } from "@/components/admin/leads/LeadList";
import { EmptyState, ErrorNote, PageHeader, Pagination } from "@/components/admin/ui";
import { cn } from "@/lib/utils";
import { MARKET_BY_CODE, MARKET_STATUS, MARKETS } from "@/lib/admin/markets";
import { Pill, Segmented } from "@/components/admin/ui";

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
  const view = sp(params, "view") === "markets" ? "markets" : "list";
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
    supabase.from("leads").select("id, country, status, priority, company, city, email, segment").limit(10000),
  ]);
  const rows = (data ?? []) as Lead[];
  const all = (stats.data ?? []) as { id: string; country: string; status: string; priority: number; company: string; city: string | null; email: string | null; segment: string }[];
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

      <div className="mb-4">
        <Segmented
          items={[
            { href: `/admin/leads${withParams(params, { view: null, page: null })}`, label: "Kontakti", active: view === "list" },
            { href: `/admin/leads${withParams(params, { view: "markets", page: null })}`, label: "Tirgi Eiropā un stratēģija", active: view === "markets" },
          ]}
        />
      </div>
      {view === "markets" ? (
        <Markets all={all} />
      ) : (
      <>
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
      )}
    </>
  );
}

type Row = { id: string; country: string; status: string; priority: number; company: string; city: string | null; email: string | null; segment: string };

function Markets({ all }: { all: Row[] }) {
  const order = { open: 0, home: 1, partner: 2, zg: 3 } as const;
  const markets = [...MARKETS].sort((a, b) => order[a.status] - order[b.status] || b.score - a.score || b.cars - a.cars);
  const count = (c: string) => all.filter((r) => r.country === c);
  const open = MARKETS.filter((m) => m.status === "open");
  const openCars = open.reduce((s, m) => s + m.cars, 0);
  // who to write first: open / home markets, best segment, has e-mail, not contacted yet
  const first = all
    .filter((r) => r.status === "new" && r.email && ["open", "home"].includes(MARKET_BY_CODE[r.country]?.status ?? ""))
    .sort((a, b) => a.priority - b.priority || (MARKET_BY_CODE[b.country]?.score ?? 0) - (MARKET_BY_CODE[a.country]?.score ?? 0))
    .slice(0, 12);
  return (
    <div className="grid gap-5">
      <div className="grid gap-3 sm:grid-cols-4">
        <Kpi label="Valstis bez Divinol partnera" value={open.length} accent />
        <Kpi label="Vieglie auto šajās valstīs (milj.)" value={Math.round(openCars)} />
        <Kpi label="Valstis ar partneri / Z+G filiāli" value={MARKETS.filter((m) => m.status === "partner" || m.status === "zg").length} />
        <Kpi label="Savākti kontakti" value={all.length} />
      </div>

      <div className="rounded-2xl border border-line bg-white p-5 shadow-card">
        <h2 className="text-[15px] font-extrabold text-ink">Stratēģija — kur iet vispirms</h2>
        <ol className="mt-2 grid gap-1.5 text-[13.5px] text-ink">
          <li><b>1. Mājas tirgi — Latvija un Igaunija.</b> Ražotāja partneru sarakstā nav neviena cita — tie ir Elama tirgi. Ātrākais pieaugums: vairumtirgotāji, auto daļu ķēdes, lauksaimniecības tehnika.</li>
          <li><b>2. Brīvie tirgi bez partnera — Norvēģija, Dānija, Austrija, Beļģija, Īrija, Lielbritānija.</b> Tur Divinol nav pārstāvēts — mērķis ir atrast <b>vienu spēcīgu izplatītāju</b> katrā valstī (vairumtirgotāji ar prioritāti 1).</li>
          <li><b>3. Valstis ar partneri</b> (Lietuva, Somija, Zviedrija, Spānija, Portugāle u.c.) — tikai pēc saskaņošanas ar Zeller+Gmelin, lai nekonkurētu ar viņu partneriem.</li>
          <li><b>Kam rakstīt:</b> vispirms vairumtirgotājiem/izplatītājiem (viens līgums = daudz veikalu), tad auto daļu ķēdēm, tad lauksaimniecības un kravas tehnikas uzņēmumiem. Pirmajā vēstulē — īss teksts, pēc atbildes — pilns piedāvājums un cenu lapa.</li>
        </ol>
        <p className="mt-3 text-[11.5px] text-muted">Partneru dati: zeller-gmelin.de → Standorte &amp; Händler, filtrs „Schmierstoffe” (30.11.2026). Auto skaits — aptuveni (ACEA/Eurostat), tirgus lieluma salīdzinājumam. Pirms darba ārvalstīs ieteicams saskaņot ar Zeller+Gmelin.</p>
      </div>

      {first.length > 0 && (
        <div className="rounded-2xl border border-line bg-white shadow-card">
          <h2 className="border-b border-line px-5 py-3 text-[15px] font-extrabold text-ink">Kam rakstīt vispirms ({first.length})</h2>
          <ul>
            {first.map((r) => (
              <li key={r.id} className="flex items-center gap-3 border-b border-line/70 px-5 py-2.5 text-[13.5px] last:border-b-0">
                <span>{MARKET_BY_CODE[r.country]?.flag}</span>
                <span className="font-bold text-ink">{r.company}</span>
                <span className="text-muted">{r.city}</span>
                <a href={`/admin/leads?country=${r.country}&q=${encodeURIComponent(r.company)}`} className="ml-auto text-[12.5px] font-semibold text-navy-600 hover:underline">Atvērt →</a>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-card">
        <table className="w-full text-[13px]">
          <thead className="bg-slate-50 text-left text-[11px] font-bold uppercase tracking-wide text-muted">
            <tr>
              <th className="px-4 py-2.5">Valsts</th>
              <th className="px-4 py-2.5">Divinol situācija</th>
              <th className="px-4 py-2.5 text-right">Auto, milj.</th>
              <th className="px-4 py-2.5">Potenciāls</th>
              <th className="px-4 py-2.5 text-right">Kontakti</th>
              <th className="px-4 py-2.5"></th>
            </tr>
          </thead>
          <tbody>
            {markets.map((m) => {
              const rows = count(m.code);
              const st = MARKET_STATUS[m.status];
              return (
                <tr key={m.code} className={cn("border-t border-line/70 align-top", m.status === "open" && "bg-emerald-50/40")}>
                  <td className="px-4 py-3 font-bold text-ink">
                    {m.flag} {m.name}
                  </td>
                  <td className="px-4 py-3">
                    <Pill tone={st.tone}>{st.label}</Pill>
                    {m.partners && <p className="mt-1 text-[12px] text-muted">{m.partners.join(", ")}</p>}
                    {m.note && <p className="mt-1 max-w-md text-[12px] text-ink/80">{m.note}</p>}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">{m.cars < 1 ? m.cars.toFixed(2) : m.cars.toFixed(1)}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-amber-500">{"★".repeat(m.score)}<span className="text-slate-200">{"★".repeat(5 - m.score)}</span></td>
                  <td className="px-4 py-3 text-right tabular-nums">
                    {rows.length}
                    {rows.length > 0 && <span className="block text-[11px] text-muted">{rows.filter((r) => r.status !== "new").length} apstrādāti</span>}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {rows.length > 0 && <a href={`/admin/leads?country=${m.code}`} className="text-[12.5px] font-semibold text-navy-600 hover:underline">Kontakti →</a>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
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
