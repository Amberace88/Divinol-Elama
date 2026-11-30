"use client";

import { useMemo, useState } from "react";
import { Check, Copy, Mail, Send } from "lucide-react";
import { toast } from "sonner";
import { setLeadStatus } from "@/lib/admin/actions/leads";
import type { Lead } from "@/lib/admin/leads";
import { MARKET_BY_CODE } from "@/lib/admin/markets";
import { DEFAULT_SENDER, generateEmail, OUTREACH_LANGS, segmentKind } from "@/lib/admin/outreach";
import { cn } from "@/lib/utils";
import { Drawer, useActionRunner } from "../client-ui";
import { btn, inputCls, selectCls, textareaCls } from "../styles";

const KIND_LABEL = { partner: "Izplatītāja piedāvājums", shop: "Veikala sortimentam", user: "Tiešais klients (serviss, tehnika, autoparks)" } as const;

export function EmailComposer({ lead, open, onClose }: { lead: Lead | null; open: boolean; onClose: () => void }) {
  const market = lead ? MARKET_BY_CODE[lead.country] : null;
  const [lang, setLang] = useState<string | null>(null);
  const [style, setStyle] = useState<"full" | "short">("full");
  const [contact, setContact] = useState<string | null>(null);
  const [edited, setEdited] = useState<{ subject?: string; body?: string }>({});
  const [copied, setCopied] = useState<string | null>(null);
  const { run, pending } = useActionRunner();

  const useLang = lang ?? (market?.lang && OUTREACH_LANGS[market.lang] ? market.lang : "en");
  const gen = useMemo(
    () =>
      lead
        ? generateEmail({ lang: useLang, company: lead.company, country: lead.country, segment: lead.segment, contact: contact ?? lead.contact_person, style, sender: DEFAULT_SENDER })
        : { subject: "", body: "" },
    [lead, useLang, contact, style],
  );
  const subject = edited.subject ?? gen.subject;
  const body = edited.body ?? gen.body;

  const reset = () => {
    setLang(null);
    setStyle("full");
    setContact(null);
    setEdited({});
  };
  const close = () => {
    reset();
    onClose();
  };
  const copy = async (what: "subject" | "body" | "all") => {
    const text = what === "subject" ? subject : what === "body" ? body : `${subject}\n\n${body}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(what);
      toast.success("Nokopēts");
      setTimeout(() => setCopied(null), 1500);
    } catch {
      toast.error("Neizdevās nokopēt — iezīmējiet tekstu un kopējiet ar Cmd+C");
    }
  };
  const mailto = lead?.email ? `mailto:${lead.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}` : null;

  return (
    <Drawer
      open={open}
      onClose={close}
      width="max-w-2xl"
      title={lead ? `E-pasts: ${lead.company}` : "E-pasts"}
      description={lead ? `${market?.flag ?? ""} ${market?.name ?? lead.country}${lead.city ? `, ${lead.city}` : ""} · ${KIND_LABEL[segmentKind(lead.segment)]}` : undefined}
      footer={
        <div className="flex w-full flex-wrap items-center gap-2">
          <button type="button" className={btn("outline")} onClick={() => copy("all")}>
            {copied === "all" ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} Kopēt visu
          </button>
          {mailto && (
            <a href={mailto} className={btn("dark")}>
              <Mail className="h-4 w-4" /> Atvērt e-pasta programmā
            </a>
          )}
          {lead && (
            <button
              type="button"
              disabled={pending}
              className={btn("primary", "md", "ml-auto")}
              onClick={() => run(() => setLeadStatus(lead.id, "contacted"), { success: "Atzīmēts: sazināts", onSuccess: close })}
            >
              <Send className="h-4 w-4" /> Nosūtīju — atzīmēt „Sazināts”
            </button>
          )}
        </div>
      }
    >
      {lead && (
        <div className="grid gap-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="grid gap-1 text-[12.5px] font-semibold text-ink">
              Valoda
              <select value={useLang} onChange={(e) => { setLang(e.target.value); setEdited({}); }} className={selectCls}>
                {Object.entries(OUTREACH_LANGS).map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-1 text-[12.5px] font-semibold text-ink">
              Garums
              <select value={style} onChange={(e) => { setStyle(e.target.value as "full" | "short"); setEdited({}); }} className={selectCls}>
                <option value="full">Pilns piedāvājums</option>
                <option value="short">Īss (pirmais kontakts)</option>
              </select>
            </label>
            <label className="grid gap-1 text-[12.5px] font-semibold text-ink">
              Uzruna (vārds)
              <input value={contact ?? lead.contact_person ?? ""} onChange={(e) => { setContact(e.target.value); setEdited({}); }} placeholder="nav obligāti" className={inputCls} />
            </label>
          </div>
          {!lead.email && <p className="rounded-lg bg-amber-50 px-3 py-2 text-[12.5px] text-amber-900">Šim uzņēmumam nav e-pasta — nokopējiet tekstu un nosūtiet caur viņu mājaslapas kontaktformu vai LinkedIn.</p>}
          {lead.email && (
            <p className="text-[12.5px] text-muted">
              Kam: <b className="text-ink">{lead.email}</b>
            </p>
          )}
          <label className="grid gap-1 text-[12.5px] font-semibold text-ink">
            <span className="flex items-center justify-between">
              Temats
              <button type="button" onClick={() => copy("subject")} className="text-[12px] font-semibold text-navy-600 hover:underline">
                {copied === "subject" ? "Nokopēts ✓" : "Kopēt"}
              </button>
            </span>
            <input value={subject} onChange={(e) => setEdited((x) => ({ ...x, subject: e.target.value }))} className={inputCls} />
          </label>
          <label className="grid gap-1 text-[12.5px] font-semibold text-ink">
            <span className="flex items-center justify-between">
              Teksts
              <button type="button" onClick={() => copy("body")} className="text-[12px] font-semibold text-navy-600 hover:underline">
                {copied === "body" ? "Nokopēts ✓" : "Kopēt"}
              </button>
            </span>
            <textarea value={body} onChange={(e) => setEdited((x) => ({ ...x, body: e.target.value }))} rows={18} className={cn(textareaCls, "font-[inherit] leading-relaxed")} />
          </label>
          <p className="text-[11.5px] text-muted">Tekstu var labot pirms kopēšanas. Ieteikums: pirmo reizi sūtiet īso versiju, pēc atbildes — pilno piedāvājumu ar cenu lapu.</p>
        </div>
      )}
    </Drawer>
  );
}
