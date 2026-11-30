import { Target } from "lucide-react";
import { requireAdmin } from "@/lib/admin/auth";
import { LEAD_COUNTRIES, LEAD_SEGMENTS, LEAD_STATUS, isDue, isHighlighted, leadScore, type Lead } from "@/lib/admin/leads";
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
  const v = sp(params, "view");
  const view = v === "markets" ? "markets" : v === "list" ? "list" : "top";
  const { supabase } = await requireAdmin();

  let query = supabase.from("leads").select("*", { count: "exact" });
  if (country) query = query.eq("country", country);
  if (segment) query = query.eq("segment", segment);
  if (status) query = query.eq("status", status);
  if (city) query = query.ilike("city", `%${city}%`);
  if (sp(params, "due") === "1") query = query.lte("next_followup_at", new Date().toISOString()).in("status", ["contacted", "interested", "offer"]);
  if (sp(params, "fresh") === "1") query = query.gt("highlight_until", new Date().toISOString());
  if (q) query = query.or(`company.ilike.%${q}%,email.ilike.%${q}%,phone.ilike.%${q}%,description.ilike.%${q}%,city.ilike.%${q}%,notes.ilike.%${q}%`);
  const from = (page - 1) * PAGE;
  const [{ data, count, error }, stats] = await Promise.all([
    query.order("country").order("segment_rank").order("priority").order("city", { nullsFirst: false }).order("company").range(from, from + PAGE - 1),
    supabase.from("leads").select("id, country, status, priority, company, city, email, phone, website, notes, segment, description, highlight_until, next_followup_at, contacted_at").limit(10000),
  ]);
  const rows = (data ?? []) as Lead[];
  const all = (stats.data ?? []) as Row[];
  const byCountry = new Map<string, number>();
  for (const r of all) byCountry.set(r.country, (byCountry.get(r.country) ?? 0) + 1);
  const worked = all.filter((r) => r.status !== "new").length;
  const clients = all.filter((r) => r.status === "client").length;
  const hasFilters = Boolean(country || segment || status || q || city || sp(params, "fresh") || sp(params, "due"));
  const exportHref = `/api/admin/leads/export${withParams(params, { view: null, page: null })}`;

  return (
    <>
      <PageHeader
        title="Potenciālie klienti"
        actions={
          <div className="flex gap-2">
            <a href={exportHref} className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-white px-3.5 text-[13px] font-bold text-ink ring-1 ring-line hover:ring-navy-300">⬇ Excel (CSV)</a>
            <AddLeadButton defaultCountry={country ?? "LV"} />
          </div>
        }
        description="Vairumtirgotāji, auto preču veikali, servisi un tehnikas uzņēmumi Eiropā, kuriem piedāvāt Divinol produktus. Kontakti no publiskiem uzņēmumu avotiem — pirms sūtīšanas ieteicams pārbaudīt."
      />

      <div className="mb-4">
        <Segmented
          items={[
            { href: `/admin/leads${withParams(params, { view: null, page: null })}`, label: "★ Kam piedāvāt — prioritātes", active: view === "top" },
            { href: `/admin/leads${withParams(params, { view: "list", page: null })}`, label: "Visi kontakti", active: view === "list" },
            { href: `/admin/leads${withParams(params, { view: "markets", page: null })}`, label: "Tirgi Eiropā un stratēģija", active: view === "markets" },
          ]}
        />
      </div>
      {view === "top" ? (
        <Top all={all} />
      ) : view === "markets" ? (
        <Markets all={all} />
      ) : (
      <>
      <div className="mb-4 grid gap-3 sm:grid-cols-4">
        <Kpi label="Kontakti kopā" value={all.length} />
        <Kpi label="Valstis" value={byCountry.size} />
        <Kpi label="Sazināti / apstrādāti" value={worked} />
        <Kpi label="Kļuvuši par klientiem" value={clients} accent />
      </div>
      {all.some(isHighlighted) && (
        <a href={`/admin/leads${withParams(params, { view: "list", fresh: "1", page: null })}`} className="mb-4 flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-2.5 text-[13px] font-semibold text-emerald-800 ring-1 ring-emerald-200 hover:bg-emerald-100">
          <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[11px] font-extrabold text-white">JAUNS</span> {all.filter(isHighlighted).length} jauni kontakti — rādīt tikai jaunos →
        </a>
      )}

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

type Row = { id: string; country: string; status: string; priority: number; company: string; city: string | null; email: string | null; phone: string | null; website: string | null; notes: string | null; segment: string; description: string | null; highlight_until: string | null; next_followup_at: string | null; contacted_at: string | null };

const TIER = {
  A: { label: "A — rakstīt šonedēļ (top 25)", desc: "25 labākie: brīvs vai mājas tirgus, izplatītājs, ir e-pasts — līdz 3 no katras valsts, lai uzreiz pārbaudītu vairākus tirgus.", ring: "ring-emerald-200", badge: "bg-emerald-600", bar: "bg-emerald-500" },
  B: { label: "B — nākamie", desc: "Labs potenciāls — rakstīt pēc A grupas vai, ja valstī jau ir atsaucība, uzreiz.", ring: "ring-amber-200", badge: "bg-amber-500", bar: "bg-amber-400" },
  C: { label: "C — rezervē", desc: "Tirgos ar Divinol partneri vai mazi uzņēmumi — tikai pēc saskaņošanas vai vēlāk.", ring: "ring-slate-200", badge: "bg-slate-400", bar: "bg-slate-300" },
} as const;

function Top({ all }: { all: Row[] }) {
  const active = all.filter((r) => !["client", "not_interested", "invalid"].includes(r.status));
  const scored = active
    .map((r) => ({ ...r, ...leadScore(r) }))
    .sort((a, b) => b.score - a.score || a.company.localeCompare(b.company))
    // A = nedēļas darba apjoms: labākie 25 (ne vairāk kā 3 no vienas valsts, lai pārbaudītu vairākus tirgus)
    .map((r) => ({ ...r, tier: (r.score >= 55 ? "B" : "C") as "A" | "B" | "C" }));
  const perCountry = new Map<string, number>();
  for (const r of scored) {
    if (r.score < 70 || scored.filter((x) => x.tier === "A").length >= 25) continue;
    const n = perCountry.get(r.country) ?? 0;
    if (n >= 3) continue;
    perCountry.set(r.country, n + 1);
    r.tier = "A";
  }
  const tiers = { A: scored.filter((r) => r.tier === "A"), B: scored.filter((r) => r.tier === "B"), C: scored.filter((r) => r.tier === "C") };

  // Valstu reitings: tirgus vērtējums × labāko kontaktu kvalitāte
  const countries = [...new Set(scored.map((r) => r.country))]
    .map((code) => {
      const rows = scored.filter((r) => r.country === code);
      const top = rows.slice(0, 5);
      const avg = top.reduce((s, r) => s + r.score, 0) / Math.max(1, top.length);
      const m = MARKET_BY_CODE[code];
      return { code, m, rows, avg: Math.round(avg), a: rows.filter((r) => r.tier === "A").length, emails: rows.filter((r) => r.email).length, best: rows[0] };
    })
    .sort((x, y) => y.avg - x.avg || y.rows.length - x.rows.length);

  const due = all.filter(isDue).sort((a, b) => (a.next_followup_at ?? "").localeCompare(b.next_followup_at ?? ""));
  const funnel = (["contacted", "interested", "offer", "client"] as const).map((s) => [s, all.filter((r) => r.status === s).length] as const);
  return (
    <div className="grid gap-5">
      <div className="rounded-2xl border border-line bg-white p-4 shadow-card">
        <p className="text-[11px] font-bold uppercase tracking-wide text-muted">Darba gaita</p>
        <div className="mt-2 flex flex-wrap items-center gap-2 text-[13px]">
          {funnel.map(([s, n], i) => (
            <span key={s} className="flex items-center gap-2">
              {i > 0 && <span className="text-muted">→</span>}
              <a href={`/admin/leads?view=list&status=${s}`} className="rounded-lg bg-slate-50 px-3 py-1.5 font-semibold text-ink ring-1 ring-line hover:ring-navy-300">
                {LEAD_STATUS[s].label} <b className="tabular-nums">{n}</b>
              </a>
            </span>
          ))}
        </div>
      </div>

      {due.length > 0 && (
        <div className="overflow-hidden rounded-2xl border border-red-200 bg-white shadow-card ring-1 ring-red-100">
          <h2 className="flex items-center gap-2 border-b border-red-100 bg-red-50 px-5 py-3 text-[15px] font-extrabold text-red-800">
            🔔 Jāsazinās atkārtoti ({due.length})
            <a href="/admin/leads?view=list&due=1" className="ml-auto text-[12.5px] font-semibold text-red-700 hover:underline">Atvērt visus →</a>
          </h2>
          <ul>
            {due.slice(0, 15).map((r) => (
              <li key={r.id} className="flex flex-wrap items-center gap-3 border-b border-line/70 px-5 py-2.5 text-[13.5px] last:border-b-0">
                <span>{MARKET_BY_CODE[r.country]?.flag}</span>
                <span className="font-bold text-ink">{r.company}</span>
                <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">{LEAD_STATUS[r.status]?.label}</span>
                <span className="text-[12px] text-muted">pēdējā saziņa {r.contacted_at ? new Date(r.contacted_at).toLocaleDateString("lv-LV") : "—"}</span>
                <a href={`/admin/leads?view=list&country=${r.country}&q=${encodeURIComponent(r.company)}`} className="ml-auto text-[12.5px] font-semibold text-navy-600 hover:underline">Rakstīt atkārtoti →</a>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-4">
        <Kpi label="A — rakstīt šonedēļ" value={tiers.A.length} accent />
        <Kpi label="B — nākamie" value={tiers.B.length} />
        <Kpi label="C — rezervē" value={tiers.C.length} />
        <Kpi label="Ar e-pastu (gatavi rakstīšanai)" value={scored.filter((r) => r.email).length} />
      </div>

      <div className="rounded-2xl border border-line bg-white p-5 shadow-card">
        <h2 className="text-[15px] font-extrabold text-ink">Kā tiek vērtēts (0–100 punkti)</h2>
        <div className="mt-2 grid gap-2 text-[12.5px] text-ink/85 sm:grid-cols-4">
          <p><b>Tirgus</b> — vai valstī nav Divinol partnera, tirgus lielums.</p>
          <p><b>Uzņēmuma veids</b> — izplatītājs &gt; kravas/lauksaimniecība &gt; rūpniecība &gt; veikals &gt; serviss.</p>
          <p><b>Lielums un atbilstība</b> — prioritāte 1–3 pēc apraksta.</p>
          <p><b>Sasniedzamība</b> — ir e-pasts / tikai tālrunis; mīnuss, ja jau tirgo citu zīmolu.</p>
        </div>
      </div>

      <div className="rounded-2xl border border-line bg-white shadow-card">
        <h2 className="border-b border-line px-5 py-3 text-[15px] font-extrabold text-ink">Valstu reitings — kur piedāvāt vispirms</h2>
        <div className="grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-3">
          {countries.map((c, i) => (
            <a key={c.code} href={`/admin/leads?view=list&country=${c.code}`} className="group bg-white p-4 transition hover:bg-navy-50/40">
              <div className="flex items-center gap-2">
                <span className="grid h-6 w-6 place-items-center rounded-full bg-navy-700 text-[11px] font-extrabold text-white">{i + 1}</span>
                <span className="text-[14.5px] font-extrabold text-ink">{c.m?.flag} {c.m?.name ?? c.code}</span>
                <span className="ml-auto text-[18px] font-extrabold tabular-nums text-ink">{c.avg}</span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100">
                <div className={cn("h-full rounded-full", c.avg >= 75 ? "bg-emerald-500" : c.avg >= 55 ? "bg-amber-400" : "bg-slate-300")} style={{ width: `${c.avg}%` }} />
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5 text-[11.5px]">
                {c.m && <Pill tone={MARKET_STATUS[c.m.status].tone}>{MARKET_STATUS[c.m.status].label}</Pill>}
                <span className="rounded-full bg-slate-100 px-2 py-0.5 font-semibold text-ink/80">{c.rows.length} kontakti</span>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 font-semibold text-ink/80">{c.emails} e-pasti</span>
                {c.a > 0 && <span className="rounded-full bg-emerald-50 px-2 py-0.5 font-bold text-emerald-700">{c.a}× A</span>}
              </div>
              {c.best && <p className="mt-2 truncate text-[12px] text-muted">Labākais: <b className="text-ink">{c.best.company}</b></p>}
            </a>
          ))}
        </div>
      </div>

      {(["A", "B", "C"] as const).map((t) =>
        tiers[t].length === 0 ? null : (
          <details key={t} open={t !== "C"} className={cn("overflow-hidden rounded-2xl border border-line bg-white shadow-card ring-1", TIER[t].ring)}>
            <summary className="flex cursor-pointer list-none items-center gap-3 border-b border-line px-5 py-3">
              <span className={cn("grid h-7 w-7 place-items-center rounded-lg text-[13px] font-extrabold text-white", TIER[t].badge)}>{t}</span>
              <span>
                <span className="block text-[15px] font-extrabold text-ink">{TIER[t].label} ({tiers[t].length})</span>
                <span className="block text-[12px] text-muted">{TIER[t].desc}</span>
              </span>
            </summary>
            <ol>
              {tiers[t].map((r) => (
                <li key={r.id} className="grid gap-2 border-b border-line/70 px-5 py-3 last:border-b-0 sm:grid-cols-[2.5rem_1fr_9rem_6rem] sm:items-center">
                  <span className="text-[12px] font-bold tabular-nums text-muted">#{scored.indexOf(r) + 1}</span>
                  <div className="min-w-0">
                    <p className="truncate text-[14px] font-bold text-ink">
                      {MARKET_BY_CODE[r.country]?.flag} {r.company}
                      <span className="ml-2 rounded-md bg-slate-100 px-1.5 py-0.5 text-[11.5px] font-semibold text-ink/80">{LEAD_SEGMENTS[r.segment] ?? r.segment}</span>
                      <span className="ml-1.5 text-[12px] font-medium text-muted">{r.city}</span>
                    </p>
                    <p className="mt-0.5 flex flex-wrap gap-1 text-[11px]">
                      {r.why.map((w) => (
                        <span key={w} className={cn("rounded-full px-2 py-0.5 font-semibold", /nav ieteicams|saskaņot|citu zīmolu|Tikai tālrunis|bezmaksas/.test(w) ? "bg-amber-50 text-amber-800" : "bg-slate-100 text-ink/75")}>{w}</span>
                      ))}
                      {isHighlighted(r) && <span className="rounded-full bg-emerald-600 px-2 py-0.5 font-bold text-white">JAUNS</span>}
                      {r.status !== "new" && <span className="rounded-full bg-blue-50 px-2 py-0.5 font-semibold text-blue-700">{LEAD_STATUS[r.status]?.label}</span>}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100"><div className={cn("h-full rounded-full", TIER[t].bar)} style={{ width: `${r.score}%` }} /></div>
                    <span className="w-7 text-right text-[13px] font-extrabold tabular-nums text-ink">{r.score}</span>
                  </div>
                  <a href={`/admin/leads?view=list&country=${r.country}&q=${encodeURIComponent(r.company)}`} className="text-right text-[12.5px] font-semibold text-navy-600 hover:underline">{r.email ? "Rakstīt →" : "Atvērt →"}</a>
                </li>
              ))}
            </ol>
          </details>
        ),
      )}
    </div>
  );
}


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
                <a href={`/admin/leads?view=list&country=${r.country}&q=${encodeURIComponent(r.company)}`} className="ml-auto text-[12.5px] font-semibold text-navy-600 hover:underline">Atvērt →</a>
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
                    {rows.length > 0 && <a href={`/admin/leads?view=list&country=${m.code}`} className="text-[12.5px] font-semibold text-navy-600 hover:underline">Kontakti →</a>}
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
