"use client";

import { useState } from "react";
import { Axe, Factory, Shapes, Ship, Store, Tractor, TreePine, Truck, Warehouse, Wrench, type LucideIcon } from "lucide-react";
import { Building2, ExternalLink, Globe, Mail, MapPin, Pencil, Phone, Plus, Trash2, User } from "lucide-react";
import { deleteLead, saveLead, setLeadStatus } from "@/lib/admin/actions/leads";
import { fmtRelative } from "@/lib/admin/format";
import { LEAD_COUNTRIES, LEAD_SEGMENTS, LEAD_STATUS, isDue, isHighlighted, type Lead } from "@/lib/admin/leads";
import { cn } from "@/lib/utils";
import { Drawer, useActionRunner, useConfirm } from "../client-ui";
import { EmailComposer } from "./EmailComposer";
import { btn, inputCls, selectCls, textareaCls } from "../styles";
import { Pill } from "../ui";

// Katrai kategorijai sava ikona un krāsa — viegli pamanīt, kur sākas jauna grupa
const SEG: Record<string, { icon: LucideIcon; bar: string; chip: string; bg: string; hint: string }> = {
  wholesale: { icon: Warehouse, bar: "border-l-indigo-500", chip: "bg-indigo-600", bg: "bg-indigo-50", hint: "Viens līgums — daudz veikalu" },
  forestdealer: { icon: Axe, bar: "border-l-orange-500", chip: "bg-orange-500", bg: "bg-orange-50", hint: "Pārdod tālāk meža klientiem" },
  forestry: { icon: TreePine, bar: "border-l-green-600", chip: "bg-green-700", bg: "bg-green-50", hint: "Ķēžu, hidrauliskās un transmisijas eļļas" },
  industry: { icon: Factory, bar: "border-l-slate-600", chip: "bg-slate-700", bg: "bg-slate-100", hint: "Industriālās eļļas un smērvielas" },
  fleet: { icon: Truck, bar: "border-l-sky-500", chip: "bg-sky-600", bg: "bg-sky-50", hint: "Motoreļļas lielos apjomos" },
  agri: { icon: Tractor, bar: "border-l-lime-600", chip: "bg-lime-700", bg: "bg-lime-50", hint: "Sezonāli lieli pasūtījumi" },
  retail: { icon: Store, bar: "border-l-violet-500", chip: "bg-violet-600", bg: "bg-violet-50", hint: "Regulāri pasūtījumi" },
  workshop: { icon: Wrench, bar: "border-l-amber-500", chip: "bg-amber-500", bg: "bg-amber-50", hint: "Eļļas maiņa un serviss" },
  marine: { icon: Ship, bar: "border-l-cyan-500", chip: "bg-cyan-600", bg: "bg-cyan-50", hint: "Jūras, moto un dārza tehnika" },
  other: { icon: Shapes, bar: "border-l-gray-400", chip: "bg-gray-500", bg: "bg-gray-50", hint: "" },
};
const seg = (k: string) => SEG[k] ?? SEG.other;

const href = (u: string) => (/^https?:\/\//i.test(u) ? u : `https://${u}`);
const host = (u: string) => u.replace(/^https?:\/\//i, "").replace(/\/$/, "");

export function LeadList({ rows }: { rows: Lead[] }) {
  const [edit, setEdit] = useState<Lead | null>(null);
  const [mail, setMail] = useState<Lead | null>(null);
  // grupēšana: valsts → kategorija
  const countries: { country: string; cats: { segment: string; items: Lead[] }[]; n: number; fresh: number }[] = [];
  for (const r of rows) {
    let c = countries[countries.length - 1];
    if (!c || c.country !== r.country) countries.push((c = { country: r.country, cats: [], n: 0, fresh: 0 }));
    let g = c.cats[c.cats.length - 1];
    if (!g || g.segment !== r.segment) c.cats.push((g = { segment: r.segment, items: [] }));
    g.items.push(r);
    c.n++;
    if (isHighlighted(r)) c.fresh++;
  }
  return (
    <>
      {countries.map((c) => (
        <section key={c.country}>
          <h3 className="sticky top-0 z-[2] flex items-center gap-2 border-b border-line bg-navy-700 px-5 py-2.5 text-[13px] font-extrabold uppercase tracking-wide text-white">
            <span>{LEAD_COUNTRIES[c.country]?.flag}</span> {LEAD_COUNTRIES[c.country]?.name ?? c.country}
            {c.fresh > 0 && <span className="rounded-full bg-emerald-500 px-2 py-0.5 text-[10.5px] tracking-normal">{c.fresh} jauni</span>}
            <span className="ml-auto font-semibold normal-case tracking-normal text-white/70">{c.n} kontakti</span>
          </h3>
          {c.cats.map((g) => (
            <div key={g.segment}>
              {(() => {
                const st = seg(g.segment);
                const Icon = st.icon;
                return (
                  <h4 className={cn("flex items-center gap-3 border-b border-t-2 border-line border-t-line border-l-[6px] px-5 py-3", st.bar, st.bg)}>
                    <span className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-xl text-white shadow-sm", st.chip)}>
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[14.5px] font-extrabold text-ink">{LEAD_SEGMENTS[g.segment] ?? g.segment}</span>
                      {st.hint && <span className="block text-[11.5px] font-medium text-muted">{st.hint}</span>}
                    </span>
                    <span className={cn("ml-auto rounded-full px-2.5 py-1 text-[12px] font-extrabold tabular-nums text-white", st.chip)}>{g.items.length}</span>
                  </h4>
                );
              })()}
              <ul>
                {g.items.map((r) => (
                  <Row key={r.id} r={r} onEdit={() => setEdit(r)} onMail={() => setMail(r)} />
                ))}
              </ul>
            </div>
          ))}
        </section>
      ))}
      <LeadDrawer lead={edit} open={!!edit} onClose={() => setEdit(null)} />
      <EmailComposer lead={mail} open={!!mail} onClose={() => setMail(null)} />
    </>
  );
}

function Row({ r, onEdit, onMail }: { r: Lead; onEdit: () => void; onMail: () => void }) {
  const { run, pending } = useActionRunner();
  const st = LEAD_STATUS[r.status] ?? LEAD_STATUS.new;
  return (
    <li className={cn("grid gap-3 border-b border-line/70 px-5 py-3.5 last:border-b-0 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1.3fr)_auto]", isHighlighted(r) && "border-l-4 border-l-emerald-500 bg-emerald-50/40")}>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span className={cn("h-2 w-2 shrink-0 rounded-full", r.priority === 1 ? "bg-red-500" : r.priority === 2 ? "bg-amber-400" : "bg-slate-300")} title={`Prioritāte ${r.priority}`} />
          <button type="button" onClick={onEdit} className="truncate text-left text-[14px] font-bold text-ink hover:text-navy-700 hover:underline">
            {r.company}
          </button>
          {isHighlighted(r) && <span className="rounded-md bg-emerald-600 px-1.5 py-0.5 text-[10.5px] font-extrabold text-white">JAUNS</span>}
          {r.city && (
            <span className="flex items-center gap-0.5 text-[12px] text-muted">
              <MapPin className="h-3 w-3" /> {r.city}
            </span>
          )}
        </div>
        {r.description && <p className="mt-1 line-clamp-2 text-[12.5px] text-muted">{r.description}</p>}
        {r.address && (
          <p className="mt-1 flex items-center gap-1 text-[12px] text-muted">
            <MapPin className="h-3.5 w-3.5 shrink-0" /> <span className="truncate">{r.address}</span>
          </p>
        )}
        {r.notes && <p className="mt-1 rounded bg-amber-50 px-2 py-1 text-[12px] text-amber-900">📝 {r.notes}</p>}
      </div>
      <div className="grid min-w-0 content-start gap-1 text-[13px]">
        {r.phone && (
          <a href={`tel:${r.phone.replace(/[^\d+]/g, "")}`} className="flex items-center gap-1.5 font-semibold text-ink hover:text-navy-700">
            <Phone className="h-3.5 w-3.5 text-muted" /> {r.phone}
          </a>
        )}
        {r.email && (
          <a href={`mailto:${r.email}`} className="flex min-w-0 items-center gap-1.5 text-navy-700 hover:underline">
            <Mail className="h-3.5 w-3.5 shrink-0 text-muted" /> <span className="truncate">{r.email}</span>
          </a>
        )}
        {r.website && (
          <a href={href(r.website)} target="_blank" rel="noreferrer" className="flex min-w-0 items-center gap-1.5 text-navy-700 hover:underline">
            <Globe className="h-3.5 w-3.5 shrink-0 text-muted" /> <span className="truncate">{host(r.website)}</span>
          </a>
        )}
        {r.contact_person && (
          <span className="flex items-center gap-1.5 text-muted">
            <User className="h-3.5 w-3.5" /> {r.contact_person}
          </span>
        )}
        {r.reg_no && (
          <span className="flex items-center gap-1.5 text-[12px] text-muted">
            <Building2 className="h-3.5 w-3.5" /> {r.reg_no}
          </span>
        )}
      </div>
      <div className="flex flex-wrap items-start gap-2 md:flex-col md:items-end">
        <Pill tone={st.tone}>{st.label}</Pill>
        <select
          aria-label="Mainīt statusu"
          disabled={pending}
          value={r.status}
          onChange={(e) => run(() => setLeadStatus(r.id, e.target.value))}
          className={cn(selectCls, "h-8 w-auto text-[12px]")}
        >
          {Object.entries(LEAD_STATUS).map(([v, s]) => (
            <option key={v} value={v}>
              {s.label}
            </option>
          ))}
        </select>
        {r.contacted_at && <span className="text-[11px] text-muted">pēdējo reizi {fmtRelative(r.contacted_at)}</span>}
        {r.next_followup_at && ["contacted", "interested", "offer"].includes(r.status) && (
          <span className={cn("rounded-full px-2 py-0.5 text-[11px] font-bold", isDue(r) ? "bg-red-600 text-white" : "bg-amber-50 text-amber-800")}>
            🔔 {isDue(r) ? "Jāatgādina tagad" : `Atgādināt ${new Date(r.next_followup_at).toLocaleDateString("lv-LV")}`}
          </span>
        )}
        <button type="button" onClick={onMail} className={btn("primary", "sm")}>
          <Mail className="h-3.5 w-3.5" /> Uzrakstīt e-pastu
        </button>
        <button type="button" onClick={onEdit} className={btn("ghost", "sm")}>
          <Pencil className="h-3.5 w-3.5" /> Labot
        </button>
      </div>
    </li>
  );
}

export function AddLeadButton({ defaultCountry }: { defaultCountry: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={btn("primary")}>
        <Plus className="h-4 w-4" /> Pievienot kontaktu
      </button>
      <LeadDrawer lead={null} defaultCountry={defaultCountry} open={open} onClose={() => setOpen(false)} />
    </>
  );
}

function LeadDrawer({ lead, open, onClose, defaultCountry = "LV" }: { lead: Lead | null; open: boolean; onClose: () => void; defaultCountry?: string }) {
  const { run, pending } = useActionRunner();
  const confirm = useConfirm();
  const [err, setErr] = useState<Record<string, string>>({});
  const k = lead?.id ?? "new";
  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const v = (n: string) => String(fd.get(n) ?? "");
    run(
      () =>
        saveLead(lead?.id ?? null, {
          country: v("country"),
          city: v("city"),
          company: v("company"),
          segment: v("segment"),
          address: v("address"),
          phone: v("phone"),
          email: v("email"),
          website: v("website"),
          contact_person: v("contact_person"),
          reg_no: v("reg_no"),
          description: v("description"),
          notes: v("notes"),
          priority: Number(v("priority")) || 2,
        }),
      { onSuccess: onClose, onError: (_m, f) => setErr(f ?? {}) },
    );
  };
  const field = (name: keyof Lead, label: string, extra?: React.InputHTMLAttributes<HTMLInputElement>) => (
    <label className="grid gap-1 text-[12.5px] font-semibold text-ink">
      {label}
      <input name={name} defaultValue={(lead?.[name] as string | null) ?? ""} className={inputCls} aria-invalid={!!err[name]} {...extra} />
      {err[name] && <span className="text-[11.5px] text-red-600">{err[name]}</span>}
    </label>
  );
  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={lead ? lead.company : "Jauns potenciālais klients"}
      description={lead?.source_url ? <a href={lead.source_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-navy-600 hover:underline">Avots <ExternalLink className="h-3 w-3" /></a> : undefined}
      footer={
        <div className="flex w-full items-center gap-2">
          {lead && (
            <button
              type="button"
              disabled={pending}
              className={btn("ghost", "md", "text-red-600 hover:bg-red-50")}
              onClick={async () => {
                if (await confirm({ title: `Dzēst „${lead.company}”?`, description: "Kontakts tiks izdzēsts no saraksta.", confirmLabel: "Dzēst", danger: true })) run(() => deleteLead(lead.id), { onSuccess: onClose });
              }}
            >
              <Trash2 className="h-4 w-4" /> Dzēst
            </button>
          )}
          <button type="submit" form={`lead-${k}`} disabled={pending} className={btn("primary", "md", "ml-auto")}>
            Saglabāt
          </button>
        </div>
      }
    >
      <form id={`lead-${k}`} key={k} onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
        <div className="sm:col-span-2">{field("company", "Uzņēmums *", { required: true })}</div>
        <label className="grid gap-1 text-[12.5px] font-semibold text-ink">
          Valsts
          <select name="country" defaultValue={lead?.country ?? defaultCountry} className={selectCls}>
            {Object.entries(LEAD_COUNTRIES).map(([c, v]) => (
              <option key={c} value={c}>
                {v.flag} {v.name}
              </option>
            ))}
          </select>
        </label>
        {field("city", "Pilsēta")}
        <label className="grid gap-1 text-[12.5px] font-semibold text-ink">
          Veids
          <select name="segment" defaultValue={lead?.segment ?? "wholesale"} className={selectCls}>
            {Object.entries(LEAD_SEGMENTS).map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-1 text-[12.5px] font-semibold text-ink">
          Prioritāte
          <select name="priority" defaultValue={String(lead?.priority ?? 2)} className={selectCls}>
            <option value="1">1 — augsta</option>
            <option value="2">2 — vidēja</option>
            <option value="3">3 — zema</option>
          </select>
        </label>
        <div className="sm:col-span-2">{field("address", "Adrese")}</div>
        {field("phone", "Tālrunis")}
        {field("email", "E-pasts", { type: "email" })}
        {field("website", "Mājaslapa")}
        {field("contact_person", "Kontaktpersona")}
        {field("reg_no", "Reģ. nr. / PVN nr.")}
        <label className="grid gap-1 text-[12.5px] font-semibold text-ink sm:col-span-2">
          Apraksts
          <textarea name="description" rows={3} defaultValue={lead?.description ?? ""} className={textareaCls} />
        </label>
        <label className="grid gap-1 text-[12.5px] font-semibold text-ink sm:col-span-2">
          Piezīmes (sarunas, piedāvājumi, atbildes)
          <textarea name="notes" rows={4} defaultValue={lead?.notes ?? ""} className={textareaCls} />
        </label>
      </form>
    </Drawer>
  );
}
