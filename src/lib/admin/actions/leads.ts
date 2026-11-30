"use server";

import { z } from "zod";
import { LEAD_COUNTRIES, LEAD_SEGMENTS, LEAD_STATUS } from "../leads";
import { ActionError, adminAction, must, revalidateAdmin, UUID_RE } from "../server";

const opt = z.string().trim().max(500).optional().transform((v) => (v ? v : null));
const leadSchema = z.object({
  country: z.string().refine((c) => c in LEAD_COUNTRIES, "Nederīga valsts"),
  city: opt,
  company: z.string().trim().min(2, "Ievadiet uzņēmuma nosaukumu").max(200),
  segment: z.string().refine((s) => s in LEAD_SEGMENTS, "Nederīgs veids"),
  address: opt,
  phone: opt,
  email: z.string().trim().max(200).optional().transform((v) => (v ? v : null)).refine((v) => !v || /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(v), "Nederīgs e-pasts"),
  website: opt,
  contact_person: opt,
  reg_no: opt,
  description: z.string().trim().max(2000).optional().transform((v) => (v ? v : null)),
  notes: z.string().trim().max(4000).optional().transform((v) => (v ? v : null)),
  priority: z.coerce.number().int().min(1).max(3).default(2),
});

export async function saveLead(id: string | null, input: z.input<typeof leadSchema>) {
  return adminAction(async ({ supabase }) => {
    const d = leadSchema.parse(input);
    if (id) {
      z.string().regex(UUID_RE).parse(id);
      must(await supabase.from("leads").update(d).eq("id", id));
    } else {
      const res = await supabase.from("leads").insert(d);
      if (res.error?.code === "23505") throw new ActionError("Šis uzņēmums šajā valstī jau ir sarakstā");
      must(res);
    }
    revalidateAdmin();
    return null;
  }, id ? "Saglabāts" : "Kontakts pievienots");
}

export async function setLeadStatus(id: string, status: string) {
  return adminAction(async ({ supabase }) => {
    z.string().regex(UUID_RE).parse(id);
    if (!LEAD_STATUS[status]) throw new ActionError("Nederīgs statuss");
    const patch: Record<string, unknown> = { status };
    if (status !== "new") patch.contacted_at = new Date().toISOString();
    // automātisks atgādinājums sazināties atkārtoti
    const days = { contacted: 7, interested: 3, offer: 5 }[status as "contacted" | "interested" | "offer"];
    patch.next_followup_at = days ? new Date(Date.now() + days * 86400000).toISOString() : null;
    must(await supabase.from("leads").update(patch).eq("id", id));
    revalidateAdmin();
    return null;
  }, `Statuss: ${LEAD_STATUS[status]?.label ?? status}`);
}

export async function deleteLead(id: string) {
  return adminAction(async ({ supabase }) => {
    z.string().regex(UUID_RE).parse(id);
    must(await supabase.from("leads").delete().eq("id", id));
    revalidateAdmin();
    return null;
  }, "Dzēsts");
}
