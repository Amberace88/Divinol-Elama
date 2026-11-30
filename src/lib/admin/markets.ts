/**
 * Divinol tirgi Eiropā — kur ir oficiāls Zeller+Gmelin smērvielu partneris un kur nav.
 * Avots: zeller-gmelin.de/haendler (filtrs „Schmierstoffe”), pārbaudīts 30.11.2026.
 * Vieglo auto skaits — aptuvens (ACEA / Eurostat, ~2023), tikai tirgus lieluma salīdzinājumam.
 */
export type MarketStatus = "home" | "open" | "partner" | "zg";
export type Market = {
  code: string;
  name: string;
  flag: string;
  lang: string; // e-pasta valoda pēc noklusējuma
  cars: number; // milj. vieglo auto (aptuveni)
  status: MarketStatus;
  partners?: string[];
  note?: string;
  score: number; // 1–5: cik vērts tur iet (augstāks = labāk)
};

export const MARKET_STATUS: Record<MarketStatus, { label: string; tone: "green" | "yellow" | "red" | "blue" }> = {
  home: { label: "Elama tirgus", tone: "blue" },
  open: { label: "Nav Divinol partnera — brīvs tirgus", tone: "green" },
  partner: { label: "Ir Divinol partneris", tone: "yellow" },
  zg: { label: "Zeller+Gmelin pašu filiāle", tone: "red" },
};

export const MARKETS: Market[] = [
  { code: "LV", name: "Latvija", flag: "🇱🇻", lang: "lv", cars: 0.73, status: "home", score: 5, note: "Mājas tirgus — vairumtirgotāji, auto daļu veikali, servisi, lauksaimniecība." },
  { code: "EE", name: "Igaunija", flag: "🇪🇪", lang: "et", cars: 0.8, status: "home", score: 5, note: "Ražotāja sarakstā partnera nav; divinol.ee jau darbojas — tuvākais izaugsmes tirgus." },
  { code: "LT", name: "Lietuva", flag: "🇱🇹", lang: "lt", cars: 1.5, status: "partner", partners: ["UAB Litech"], score: 3, note: "Ir partneris — piedāvāt var tikai saskaņojot ar Zeller+Gmelin." },
  { code: "FI", name: "Somija", flag: "🇫🇮", lang: "fi", cars: 2.7, status: "partner", partners: ["Telko Oy Lubricants"], score: 2 },
  { code: "SE", name: "Zviedrija", flag: "🇸🇪", lang: "sv", cars: 4.9, status: "partner", partners: ["Telko Sweden AB"], score: 2 },
  { code: "NO", name: "Norvēģija", flag: "🇳🇴", lang: "nb", cars: 2.9, status: "open", score: 5, note: "Partnera nav, augstas cenas, liels lauksaimniecības, jūras un kravas transporta segments." },
  { code: "DK", name: "Dānija", flag: "🇩🇰", lang: "da", cars: 2.8, status: "open", score: 5, note: "Partnera nav, tuvs loģistikai, spēcīga lauksaimniecība." },
  { code: "IS", name: "Islande", flag: "🇮🇸", lang: "en", cars: 0.27, status: "open", score: 3, note: "Mazs, bet dārgs tirgus; jūras un kravas tehnika." },
  { code: "PL", name: "Polija", flag: "🇵🇱", lang: "pl", cars: 26, status: "zg", partners: ["Zeller+Gmelin Sp. z o.o.", "CPIR", "Eurooil u.c. (9)"], score: 1 },
  { code: "DE", name: "Vācija", flag: "🇩🇪", lang: "de", cars: 49, status: "zg", partners: ["Zeller+Gmelin (ražotājs)"], score: 1 },
  { code: "NL", name: "Nīderlande", flag: "🇳🇱", lang: "nl", cars: 9.2, status: "partner", partners: ["Lubes Industries B.V."], score: 2 },
  { code: "BE", name: "Beļģija", flag: "🇧🇪", lang: "fr", cars: 6.0, status: "open", score: 4, note: "Partnera nav; liels loģistikas un auto tirdzniecības centrs." },
  { code: "LU", name: "Luksemburga", flag: "🇱🇺", lang: "fr", cars: 0.45, status: "open", score: 2 },
  { code: "AT", name: "Austrija", flag: "🇦🇹", lang: "de", cars: 5.2, status: "open", score: 4, note: "Partnera nav; vāciski runājošs — vācu zīmols tiek novērtēts." },
  { code: "CH", name: "Šveice", flag: "🇨🇭", lang: "de", cars: 4.8, status: "partner", partners: ["Viscotex Schmiertechnik AG", "Geiger SA"], score: 1 },
  { code: "FR", name: "Francija", flag: "🇫🇷", lang: "fr", cars: 39, status: "partner", partners: ["F.T.A. SAS"], score: 2, note: "Liels tirgus, viens partneris — iespējami reģioni/segmenti, saskaņojot." },
  { code: "GB", name: "Lielbritānija", flag: "🇬🇧", lang: "en", cars: 34, status: "open", score: 4, note: "Partnera nav; liels tirgus (pēc Brexit — muita/dokumenti)." },
  { code: "IE", name: "Īrija", flag: "🇮🇪", lang: "en", cars: 2.3, status: "open", score: 4, note: "Partnera nav; ES, angļu valoda, liela lauksaimniecība." },
  { code: "ES", name: "Spānija", flag: "🇪🇸", lang: "es", cars: 25, status: "zg", partners: ["Zeller+Gmelin Spain"], score: 1 },
  { code: "PT", name: "Portugāle", flag: "🇵🇹", lang: "pt", cars: 5.6, status: "partner", partners: ["Lusaro Markcolor S.L.", "Zeller+Gmelin Spain"], score: 1 },
  { code: "IT", name: "Itālija", flag: "🇮🇹", lang: "it", cars: 40, status: "zg", partners: ["Zeller+Gmelin Italia", "Lubroservice"], score: 1 },
  { code: "GR", name: "Grieķija", flag: "🇬🇷", lang: "en", cars: 5.4, status: "open", score: 3, note: "Partnera nav; liela salu un jūras tehnika." },
  { code: "CY", name: "Kipra", flag: "🇨🇾", lang: "en", cars: 0.6, status: "open", score: 2 },
  { code: "MT", name: "Malta", flag: "🇲🇹", lang: "en", cars: 0.42, status: "open", score: 2 },
  { code: "CZ", name: "Čehija", flag: "🇨🇿", lang: "en", cars: 6.3, status: "zg", partners: ["Zeller+Gmelin s.r.o."], score: 1 },
  { code: "SK", name: "Slovākija", flag: "🇸🇰", lang: "en", cars: 2.7, status: "partner", partners: ["Faren Slovakia", "Zeller+Gmelin s.r.o."], score: 1 },
  { code: "HU", name: "Ungārija", flag: "🇭🇺", lang: "en", cars: 3.9, status: "partner", partners: ["Industrial Investment Zrt."], score: 1 },
  { code: "SI", name: "Slovēnija", flag: "🇸🇮", lang: "en", cars: 1.2, status: "partner", partners: ["Murnik d.o.o."], score: 1 },
  { code: "HR", name: "Horvātija", flag: "🇭🇷", lang: "en", cars: 1.8, status: "partner", partners: ["Murnik d.o.o."], score: 1 },
  { code: "RO", name: "Rumānija", flag: "🇷🇴", lang: "en", cars: 8.0, status: "partner", partners: ["Divinol Lubricants S.R.L."], score: 1 },
  { code: "BG", name: "Bulgārija", flag: "🇧🇬", lang: "en", cars: 3.0, status: "partner", partners: ["Master 11 Ltd.", "Ko Nik OOD"], score: 1 },
  { code: "UA", name: "Ukraina", flag: "🇺🇦", lang: "en", cars: 9.0, status: "partner", partners: ["Tekson-A GmbH"], score: 1 },
  { code: "MD", name: "Moldova", flag: "🇲🇩", lang: "en", cars: 0.9, status: "open", score: 2 },
  { code: "RS", name: "Serbija", flag: "🇷🇸", lang: "en", cars: 2.4, status: "partner", score: 1 },
  { code: "BA", name: "Bosnija un Hercegovina", flag: "🇧🇦", lang: "en", cars: 1.0, status: "partner", score: 1 },
  { code: "ME", name: "Melnkalne", flag: "🇲🇪", lang: "en", cars: 0.25, status: "partner", score: 1 },
  { code: "MK", name: "Ziemeļmaķedonija", flag: "🇲🇰", lang: "en", cars: 0.45, status: "partner", score: 1 },
  { code: "AL", name: "Albānija", flag: "🇦🇱", lang: "en", cars: 0.6, status: "partner", score: 1 },
  { code: "XK", name: "Kosova", flag: "🇽🇰", lang: "en", cars: 0.35, status: "partner", score: 1 },
  { code: "TR", name: "Turcija", flag: "🇹🇷", lang: "en", cars: 16, status: "zg", partners: ["Zeller+Gmelin Endüstriyel Ürünler"], score: 1 },
];

export const MARKET_BY_CODE = Object.fromEntries(MARKETS.map((m) => [m.code, m])) as Record<string, Market>;
