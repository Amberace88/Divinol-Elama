import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Clock, Eye, Globe, LogIn, Monitor, Pencil, Plus, Trash2 } from "lucide-react";
import { requireAdmin } from "@/lib/admin/auth";
import { fmtDateTime } from "@/lib/admin/format";
import { entryLabel, fieldLabel, fmtValue, isAuditViewer, TABLE_LABEL, type AuditRow } from "@/lib/admin/audit";
import { PageHeader } from "@/components/admin/ui";
import { cn } from "@/lib/utils";

export const metadata = { title: "Pieslēgšanās gaita" };
export const dynamic = "force-dynamic";

type View = { id: number; at: string; path: string; title: string | null };

const rigaTime = new Intl.DateTimeFormat("lv-LV", { timeZone: "Europe/Riga", hour: "2-digit", minute: "2-digit", second: "2-digit" });
const rigaDay = new Intl.DateTimeFormat("lv-LV", { timeZone: "Europe/Riga", weekday: "long", day: "numeric", month: "long", year: "numeric" });

const SECTION: [RegExp, string][] = [
  [/^\/admin\/?$/, "Pārskats"],
  [/^\/admin\/orders\/new/, "Jauns manuālais pasūtījums"],
  [/^\/admin\/orders\/[^/?]+/, "Pasūtījuma kartīte"],
  [/^\/admin\/orders/, "Pasūtījumi"],
  [/^\/admin\/products\/new-batch|^\/admin\/products\/review/, "Jaunie produkti"],
  [/^\/admin\/products\/[^/?]+/, "Produkta kartīte"],
  [/^\/admin\/products/, "Produkti"],
  [/^\/admin\/customers\/[^/?]+/, "Klienta kartīte"],
  [/^\/admin\/customers/, "Klienti"],
  [/^\/admin\/invoices/, "Rēķini"],
  [/^\/admin\/inquiries/, "Pieprasījumi"],
  [/^\/admin\/shipping/, "Sūtījumi"],
  [/^\/admin\/raben/, "Raben kravas"],
  [/^\/admin\/promotions/, "Akcijas"],
  [/^\/admin\/categories/, "Kategorijas"],
  [/^\/admin\/analytics/, "Apmeklējums"],
  [/^\/admin\/settings/, "Iestatījumi"],
  [/^\/admin\/audit/, "Darbību žurnāls"],
];
const sectionOf = (path: string) => SECTION.find(([re]) => re.test(path))?.[1] ?? path;

function device(ua?: string) {
  if (!ua) return null;
  const os = /iPhone/.test(ua) ? "iPhone" : /iPad/.test(ua) ? "iPad" : /Android/.test(ua) ? "Android" : /Mac OS X/.test(ua) ? "Mac" : /Windows/.test(ua) ? "Windows" : /Linux/.test(ua) ? "Linux" : "";
  const br = /Edg\//.test(ua) ? "Edge" : /OPR\//.test(ua) ? "Opera" : /Chrome\//.test(ua) ? "Chrome" : /Firefox\//.test(ua) ? "Firefox" : /Safari\//.test(ua) ? "Safari" : "";
  return [br, os].filter(Boolean).join(" · ") || ua.slice(0, 80);
}

function dur(ms: number) {
  if (ms < 60_000) return `${Math.max(1, Math.round(ms / 1000))} s`;
  const m = Math.round(ms / 60_000);
  return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`;
}

const ACT = {
  INSERT: { verb: "Pievienoja", icon: Plus, cls: "bg-emerald-50 text-emerald-700" },
  UPDATE: { verb: "Mainīja", icon: Pencil, cls: "bg-sky-50 text-sky-700" },
  DELETE: { verb: "Dzēsa", icon: Trash2, cls: "bg-red-50 text-red-700" },
} as const;

export default async function VisitPage({ params }: { params: Promise<{ id: string }> }) {
  const { supabase, user } = await requireAdmin();
  if (!isAuditViewer(user.email)) notFound();
  const id = Number((await params).id);
  if (!Number.isFinite(id)) notFound();

  const { data: visit } = await supabase.from("audit_log").select("*").eq("id", id).eq("action", "VISIT").maybeSingle<AuditRow>();
  if (!visit) notFound();

  const [{ data: nextVisit }, { data: viewsData }] = await Promise.all([
    supabase.from("audit_log").select("at").eq("actor_id", visit.actor_id).eq("action", "VISIT").gt("at", visit.at).order("at").limit(1).maybeSingle<{ at: string }>(),
    supabase.from("admin_page_views").select("id, at, path, title").eq("visit_id", id).order("at").limit(1000),
  ]);
  const views = (viewsData ?? []) as View[];

  // the visit lasts until the last page view (+ a short grace) or, for older visits without page views, at most 3 h / until the next visit
  const start = new Date(visit.at).getTime();
  const lastView = views.length ? new Date(views[views.length - 1].at).getTime() : start;
  const hardEnd = Math.min(nextVisit ? new Date(nextVisit.at).getTime() : Infinity, start + 3 * 3_600_000);
  const end = views.length ? Math.min(lastView + 30 * 60_000, hardEnd) : hardEnd;

  const { data: changesData } = await supabase
    .from("audit_log")
    .select("*")
    .eq("actor_id", visit.actor_id)
    .neq("action", "VISIT")
    .eq("auto", false)
    .gte("at", new Date(start - 60_000).toISOString())
    .lt("at", new Date(Number.isFinite(end) ? end : start + 3 * 3_600_000).toISOString())
    .order("at")
    .limit(500);
  const changes = (changesData ?? []) as AuditRow[];

  const who = visit.actor_email === "elama@elama.lv" ? "Arnis (Elama)" : visit.actor_id === user.id ? "Tu" : visit.actor_email ?? "—";
  const meta = (visit.changes ?? {}) as { ua?: string; ip?: string; country?: string };

  // one timeline: page views + changes
  type Item = { at: string; kind: "view"; v: View; stay: number | null } | { at: string; kind: "change"; c: AuditRow };
  const items: Item[] = [
    ...views.map((v, i) => ({ at: v.at, kind: "view" as const, v, stay: i + 1 < views.length ? new Date(views[i + 1].at).getTime() - new Date(v.at).getTime() : null })),
    ...changes.map((c) => ({ at: c.at, kind: "change" as const, c })),
  ].sort((a, b) => a.at.localeCompare(b.at));

  const total = views.length ? lastView - start : changes.length ? new Date(changes[changes.length - 1].at).getTime() - start : 0;
  const sections = [...new Set(views.map((v) => sectionOf(v.path)))];

  return (
    <div className="mx-auto max-w-4xl">
      <Link href="/admin/audit" className="mb-3 inline-flex items-center gap-1.5 text-[13px] font-semibold text-navy-600 hover:underline">
        <ArrowLeft className="h-4 w-4" /> Atpakaļ uz žurnālu
      </Link>
      <PageHeader title={`${who} — pieslēgšanās`} description={`${rigaDay.format(new Date(visit.at))}, ${rigaTime.format(new Date(visit.at))}`} />

      <div className="mb-5 grid gap-3 sm:grid-cols-4">
        <Stat icon={Clock} label="Ilgums" value={total ? dur(total) : "—"} />
        <Stat icon={Eye} label="Atvērtas lapas" value={String(views.length)} />
        <Stat icon={Pencil} label="Izmaiņas" value={String(changes.length)} />
        <Stat icon={Monitor} label="Ierīce" value={device(meta.ua) ?? "—"} small />
      </div>
      {(meta.ip || meta.country) && (
        <p className="-mt-2 mb-5 flex items-center gap-2 text-[12.5px] text-muted">
          <Globe className="h-4 w-4" /> IP {meta.ip ?? "—"}
          {meta.country ? ` · valsts ${meta.country}` : ""}
        </p>
      )}
      {sections.length > 0 && (
        <div className="mb-5 flex flex-wrap gap-1.5">
          {sections.map((s) => (
            <span key={s} className="rounded-full bg-white px-2.5 py-1 text-[12px] font-semibold text-navy-700 ring-1 ring-line">
              {s}
            </span>
          ))}
        </div>
      )}

      {views.length === 0 && (
        <p className="mb-4 rounded-xl bg-amber-50 px-4 py-3 text-[13px] text-amber-900">
          Lapu skatījumi tiek ierakstīti no 28.11.2026. Šai pieslēgšanās reizei ir redzamas tikai izmaiņas, kas tika veiktas pēc tās (līdz nākamajai pieslēgšanās reizei, ne ilgāk par 3 h).
        </p>
      )}

      <ol className="relative overflow-hidden rounded-2xl border border-line bg-white shadow-card">
        <li className="flex items-center gap-3 border-b border-line/70 px-5 py-3">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-slate-100 text-slate-600"><LogIn className="h-4 w-4" /></span>
          <span className="text-[13.5px] font-bold text-ink">Pieslēdzās administrācijai</span>
          <time className="ml-auto text-[12px] tabular-nums text-muted">{rigaTime.format(new Date(visit.at))}</time>
        </li>
        {items.length === 0 && <li className="px-5 py-6 text-center text-[13px] text-muted">Šajā reizē nekas netika mainīts.</li>}
        {items.map((it, i) =>
          it.kind === "view" ? (
            <li key={`v${it.v.id}`} className="flex items-center gap-3 border-b border-line/70 px-5 py-2.5 last:border-b-0">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-navy-50 text-navy-600"><Eye className="h-4 w-4" /></span>
              <div className="min-w-0 flex-1">
                <Link href={it.v.path} className="block truncate text-[13.5px] font-semibold text-navy-700 hover:underline">
                  {it.v.title && it.v.title !== "ELAMA admin" ? it.v.title : sectionOf(it.v.path)}
                </Link>
                <span className="block truncate text-[11.5px] text-muted">{sectionOf(it.v.path)} · {it.v.path}</span>
              </div>
              {it.stay != null && <span className="shrink-0 text-[11.5px] text-muted">{dur(it.stay)}</span>}
              <time className="w-16 shrink-0 text-right text-[12px] tabular-nums text-muted">{rigaTime.format(new Date(it.at))}</time>
            </li>
          ) : (
            <ChangeRow key={`c${it.c.id}-${i}`} c={it.c} />
          ),
        )}
      </ol>
      <p className="mt-3 text-[11.5px] text-muted">Sākums {fmtDateTime(visit.at)}. Ieraksti ir tikai lasāmi — tos nevar labot vai dzēst.</p>
    </div>
  );
}

function Stat({ icon: Icon, label, value, small }: { icon: typeof Clock; label: string; value: string; small?: boolean }) {
  return (
    <div className="rounded-2xl border border-line bg-white p-4 shadow-card">
      <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-muted"><Icon className="h-3.5 w-3.5" /> {label}</p>
      <p className={cn("mt-1 font-extrabold text-ink", small ? "text-[14px]" : "text-[22px]")}>{value}</p>
    </div>
  );
}

function ChangeRow({ c }: { c: AuditRow }) {
  const a = ACT[c.action as keyof typeof ACT] ?? ACT.UPDATE;
  const Icon = a.icon;
  const diff = c.action === "UPDATE" ? Object.entries(c.changes ?? {}).slice(0, 6) : [];
  return (
    <li className="flex gap-3 border-b border-line/70 bg-amber-50/30 px-5 py-3 last:border-b-0">
      <span className={cn("mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full", a.cls)}><Icon className="h-4 w-4" /></span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 text-[13.5px]">
          <span className="font-bold text-ink">{a.verb}</span>
          <span className="text-muted">{TABLE_LABEL[c.table_name] ?? c.table_name}</span>
          <span className="min-w-0 truncate font-semibold text-ink">{entryLabel(c)}</span>
          <time className="ml-auto text-[12px] tabular-nums text-muted">{rigaTime.format(new Date(c.at))}</time>
        </div>
        {diff.length > 0 && (
          <dl className="mt-1.5 grid gap-1">
            {diff.map(([k, pair]) => {
              const [b, af] = Array.isArray(pair) && pair.length === 2 ? pair : [null, pair];
              return (
                <div key={k} className="flex flex-wrap items-center gap-1.5 text-[12.5px]">
                  <dt className="font-semibold text-muted">{fieldLabel(k)}:</dt>
                  <dd className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded bg-red-50 px-1.5 text-red-800 line-through">{fmtValue(k, b)}</span>
                    <ArrowRight className="h-3 w-3 text-muted" />
                    <span className="rounded bg-emerald-50 px-1.5 font-semibold text-emerald-800">{fmtValue(k, af)}</span>
                  </dd>
                </div>
              );
            })}
          </dl>
        )}
      </div>
    </li>
  );
}
