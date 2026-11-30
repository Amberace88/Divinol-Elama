/** Potenciālie klienti — shared labels (server + client). */
import { MARKETS, MARKET_BY_CODE } from "./markets";

export const LEAD_COUNTRIES: Record<string, { name: string; flag: string }> = Object.fromEntries(MARKETS.map((m) => [m.code, { name: m.name, flag: m.flag }]));
export const LEAD_SEGMENTS: Record<string, string> = {
  wholesale: "Vairumtirgotājs / izplatītājs",
  retail: "Auto preču veikals",
  workshop: "Autoserviss",
  agri: "Lauksaimniecības tehnika",
  forestry: "Mežizstrāde / kokzāģētava",
  forestdealer: "Meža tehnikas / zāģu tirgotājs",
  industry: "Rūpniecība",
  fleet: "Transports / autoparks",
  marine: "Jūras / moto / dārza tehnika",
  other: "Cits",
};
export const LEAD_STATUS: Record<string, { label: string; tone: import("./labels").Tone }> = {
  new: { label: "Jauns", tone: "gray" },
  contacted: { label: "Sazināts", tone: "blue" },
  interested: { label: "Interesējas", tone: "yellow" },
  offer: { label: "Nosūtīts piedāvājums", tone: "purple" },
  client: { label: "Klients", tone: "green" },
  not_interested: { label: "Nav intereses", tone: "red" },
  invalid: { label: "Nederīgs kontakts", tone: "red" },
};
export type Lead = {
  id: string;
  country: string;
  city: string | null;
  company: string;
  segment: string;
  address: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  contact_person: string | null;
  reg_no: string | null;
  description: string | null;
  source_url: string | null;
  status: string;
  priority: number;
  notes: string | null;
  contacted_at: string | null;
  created_at: string;
  updated_at: string;
  highlight_until?: string | null;
  next_followup_at?: string | null;
};

/* ---------- Prioritāšu vērtējums (0–100) ---------- */

export type ScoreInput = { country: string; segment: string; priority: number; email: string | null; phone?: string | null; website?: string | null; notes?: string | null; status: string };
const MARKET_PTS = { open: 34, home: 30, partner: 10, zg: 0 } as const;
const SEGMENT_PTS: Record<string, number> = { wholesale: 26, fleet: 18, agri: 18, forestry: 18, forestdealer: 24, industry: 15, retail: 11, workshop: 8, marine: 8, other: 4 };
const SEGMENT_WHY: Record<string, string> = { wholesale: "Izplatītājs — viens līgums, daudz veikalu", fleet: "Kravas transports — lieli apjomi", agri: "Lauksaimniecība — sezonāli lieli pasūtījumi", forestry: "Mežizstrāde — ķēžu un hidrauliskās eļļas lielos apjomos", forestdealer: "Meža tehnikas tirgotājs — pārdod tālāk savējiem klientiem", industry: "Rūpniecība — industriālās eļļas", retail: "Veikals — regulāri pasūtījumi" };

export function leadScore(r: ScoreInput): { score: number; tier: "A" | "B" | "C"; why: string[] } {
  const m = MARKET_BY_CODE[r.country];
  const why: string[] = [];
  let s = 0;
  if (m) {
    s += MARKET_PTS[m.status] + m.score * 2;
    if (m.status === "open") why.push("Brīvs tirgus — Divinol nav pārstāvēts");
    if (m.status === "home") why.push("Elama tirgus");
    if (m.status === "partner") why.push("Valstī ir Divinol partneris — saskaņot");
    if (m.status === "zg") why.push("Zeller+Gmelin filiāle — nav ieteicams");
  }
  s += SEGMENT_PTS[r.segment] ?? 4;
  if (SEGMENT_WHY[r.segment]) why.push(SEGMENT_WHY[r.segment]);
  s += r.priority === 1 ? 14 : r.priority === 2 ? 7 : 0;
  if (r.email) { const free = /@(gmail|inbox|hotmail|outlook|yahoo|mail|telia|otenet|cytanet|pt)\./i.test(r.email); s += free ? 9 : 12; why.push(free ? "E-pasts (bezmaksas pastkaste)" : "Ir e-pasts"); } else if (r.phone) { s += 4; why.push("Tikai tālrunis"); }
  if (r.website) s += 2;
  if (r.notes?.includes("cita zīmola")) { s -= 8; why.push("Jau tirgo citu zīmolu"); }
  const score = Math.max(0, Math.min(100, Math.round(s)));
  return { score, tier: score >= 75 ? "A" : score >= 55 ? "B" : "C", why };
}

export const isHighlighted = (r: { highlight_until?: string | null }) => !!r.highlight_until && new Date(r.highlight_until).getTime() > Date.now();
export const isDue = (r: { next_followup_at?: string | null; status: string }) => !!r.next_followup_at && ["contacted", "interested", "offer"].includes(r.status) && new Date(r.next_followup_at).getTime() <= Date.now();
