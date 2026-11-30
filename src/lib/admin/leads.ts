/** Potenciālie klienti — shared labels (server + client). */
import { MARKETS } from "./markets";

export const LEAD_COUNTRIES: Record<string, { name: string; flag: string }> = Object.fromEntries(MARKETS.map((m) => [m.code, { name: m.name, flag: m.flag }]));
export const LEAD_SEGMENTS: Record<string, string> = {
  wholesale: "Vairumtirgotājs / izplatītājs",
  retail: "Auto preču veikals",
  workshop: "Autoserviss",
  agri: "Lauksaimniecības tehnika",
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
};
