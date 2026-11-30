"use client";

import { useState } from "react";
import { Building2, ExternalLink, Globe, Mail, MapPin, Pencil, Phone, Plus, Trash2, User } from "lucide-react";
import { deleteLead, saveLead, setLeadStatus } from "@/lib/admin/actions/leads";
import { fmtRelative } from "@/lib/admin/format";
import { LEAD_COUNTRIES, LEAD_SEGMENTS, LEAD_STATUS, type Lead } from "@/lib/admin/leads";
import { cn } from "@/lib/utils";
import { Drawer, useActionRunner, useConfirm } from "../client-ui";
import { EmailComposer } from "./EmailComposer";
import { btn, inputCls, selectCls, textareaCls } from "../styles";
import { Pill } from "../ui";

const href = (u: string) => (/^https?:\/\//i.test(u) ? u : `https://${u}`);
const host = (u: string) => u.replace(/^https?:\/\//i, "").replace(/\/$/, "");

export function LeadList({ rows }: { rows: Lead[] }) {
  const [edit, setEdit] = useState<Lead | null>(null);
  const [mail, setMail] = useState<Lead | null>(null);
  // group by country → city
  const groups: { key: string; country: string; city: string; items: Lead[] }[] = [];
  for (const r of rows) {
    const key = `${r.country}|${r.city ?? ""}`;
    const g = groups[groups.length - 1];
    if (g && g.key === key) g.items.push(r);
    else groups.push({ key, country: r.country, city: r.city ?? "Pilsēta nav norādīta", items: [r] });
  }
  return (
    <>
      {groups.map((g) => (
        <section key={g.key}>
          <h3 className="sticky top-0 z-[1] flex items-center gap-2 border-b border-line bg-slate-50/95 px-5 py-2 text-[12px] font-extrabold uppercase tracking-wide text-navy-700 backdrop-blur">
            <span>{LEAD_COUNTRIES[g.country]?.flag}</span> {LEAD_COUNTRIES[g.country]?.name ?? g.country}
            <span className="text-muted">·</span> <MapPin className="h-3.5 w-3.5" /> {g.city}
            <span className="ml-auto font-semibold normal-case tracking-normal text-muted">{g.items.length}</span>
          </h3>
          <ul>
            {g.items.map((r) => (
              <Row key={r.id} r={r} onEdit={() => setEdit(r)} onMail={() => setMail(r)} />
            ))}
          </ul>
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
    <li className="grid gap-3 border-b border-line/70 px-5 py-3.5 last:border-b-0 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1.3fr)_auto]">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span className={cn("h-2 w-2 shrink-0 rounded-full", r.priority === 1 ? "bg-red-500" : r.priority === 2 ? "bg-amber-400" : "bg-slate-300")} title={`Prioritāte ${r.priority}`} />
          <button type="button" onClick={onEdit} className="truncate text-left text-[14px] font-bold text-ink hover:text-navy-700 hover:underline">
            {r.company}
          </button>
          <span className="rounded-md bg-navy-50 px-1.5 py-0.5 text-[11px] font-semibold text-navy-700">{LEAD_SEGMENTS[r.segment] ?? r.segment}</span>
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
