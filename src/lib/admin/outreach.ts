/** E-pasta piedāvājumu ģenerators potenciālajiem klientiem (bez AI — gatavas, pārbaudītas veidnes 11 valodās). */
export const OUTREACH_LANGS: Record<string, string> = {
  lv: "Latviešu", en: "English", et: "Eesti", fi: "Suomi", sv: "Svenska", nb: "Norsk", da: "Dansk", de: "Deutsch", fr: "Français", es: "Español", pt: "Português",
};

type Kind = "partner" | "shop" | "user";
export const segmentKind = (segment: string): Kind => (segment === "wholesale" || segment === "forestdealer" ? "partner" : segment === "retail" ? "shop" : "user");

type T = {
  subject: Record<Kind, string>;
  hi: (contact: string | null) => string;
  intro: string;
  pitch: Record<Kind, string>;
  bullets: string[];
  offer: Record<Kind, string>;
  cta: string;
  short: Record<Kind, string>;
  bye: string;
};

const L: Record<string, T> = {
  lv: {
    subject: { partner: "Sadarbība: Divinol smērvielas (Vācija, kopš 1866) — {company}", shop: "Divinol eļļas Jūsu veikala sortimentā — {company}", user: "Divinol eļļas un smērvielas {company} — izdevīgs piedāvājums" },
    hi: (c) => (c ? `Labdien, ${c}!` : "Labdien!"),
    intro: "Esmu Arnis no SIA Elama — oficiālā Divinol (Zeller+Gmelin, Vācija) pārstāvja Latvijā.",
    pitch: {
      partner: "Meklējam uzticamus izplatītājus {country} un redzam, ka {company} strādā tieši šajā jomā.",
      shop: "Piedāvājam {company} papildināt sortimentu ar vācu Divinol eļļām — kvalitāte kā premium zīmoliem, bet ar labāku cenu un peļņas maržu.",
      user: "Piedāvājam {company} tiešu sadarbību eļļu un smērvielu piegādē — vācu kvalitāte par izdevīgu cenu.",
    },
    bullets: [
      "Ražots Vācijā kopš 1866. gada, ģimenes uzņēmums Zeller+Gmelin",
      "Pilns klāsts: motoreļļas (ar VW, MB, BMW, Ford u.c. apstiprinājumiem), transmisijas eļļas, smērvielas, hidrauliskās un lauksaimniecības eļļas",
      "Iepakojumi no 1 L līdz 200 L mucām un 1000 L konteineriem",
      "Tehniskās un drošības datu lapas, palīdzība eļļu izvēlē",
    ],
    offer: {
      partner: "Varam piedāvāt izplatītāja cenas, apmācību, mārketinga materiālus un paraugus.",
      shop: "Varam piedāvāt veikala cenas, nelielu pirmo pasūtījumu un plauktu materiālus.",
      user: "Varam piedāvāt B2B cenas un piegādi tieši uz Jūsu objektu.",
    },
    cta: "Vai būtu laiks īsam zvanam šonedēļ? Labprāt nosūtīšu cenu lapu un katalogu.",
    short: {
      partner: "Meklējam Divinol (Vācija, kopš 1866) izplatītāju {country} — vai {company} tas varētu interesēt? Labprāt nosūtīšu izplatītāja cenas un katalogu.",
      shop: "Vai {company} interesētu vācu Divinol eļļas sortimentā ar labu peļņas maržu? Labprāt nosūtīšu cenas un katalogu.",
      user: "Vai {company} interesētu vācu Divinol eļļas un smērvielas par B2B cenām ar piegādi? Labprāt nosūtīšu piedāvājumu.",
    },
    bye: "Ar cieņu,",
  },
  en: {
    subject: { partner: "Partnership: Divinol lubricants (Germany, since 1866) — {company}", shop: "Divinol oils for your store — {company}", user: "Divinol oils & lubricants for {company} — a strong offer" },
    hi: (c) => (c ? `Dear ${c},` : "Hello,"),
    intro: "My name is Arnis, from SIA Elama — the official Divinol (Zeller+Gmelin, Germany) representative in Latvia.",
    pitch: {
      partner: "We are looking for reliable distribution partners in {country}, and {company} looks like a great fit.",
      shop: "We would like to offer {company} German Divinol oils for your range — premium quality with a better price and margin than the big brands.",
      user: "We would like to supply {company} directly with oils and lubricants — German quality at a competitive price.",
    },
    bullets: [
      "Made in Germany since 1866 by the family company Zeller+Gmelin",
      "Full range: engine oils (VW, MB, BMW, Ford and other OEM approvals), gear oils, greases, hydraulic and agricultural oils",
      "Packs from 1 L up to 200 L drums and 1000 L IBCs",
      "Technical and safety data sheets, help with product selection",
    ],
    offer: {
      partner: "We can offer distributor pricing, product training, marketing materials and samples.",
      shop: "We can offer retail pricing, a small first order and shelf materials.",
      user: "We can offer B2B pricing and delivery straight to your site.",
    },
    cta: "Would you have time for a short call this week? I am happy to send our price list and catalogue.",
    short: {
      partner: "We are looking for a Divinol (Germany, since 1866) distributor in {country} — would this interest {company}? Happy to send distributor prices and our catalogue.",
      shop: "Would {company} be interested in German Divinol oils for your range, with a good margin? Happy to send prices and our catalogue.",
      user: "Would {company} be interested in German Divinol oils and lubricants at B2B prices with delivery? Happy to send an offer.",
    },
    bye: "Kind regards,",
  },
  et: {
    subject: { partner: "Koostöö: Divinoli määrdeained (Saksamaa, aastast 1866) — {company}", shop: "Divinoli õlid teie poe sortimenti — {company}", user: "Divinoli õlid ja määrdeained ettevõttele {company}" },
    hi: (c) => (c ? `Tere, ${c}!` : "Tere!"),
    intro: "Olen Arnis ettevõttest SIA Elama — Divinoli (Zeller+Gmelin, Saksamaa) ametlik esindaja Lätis.",
    pitch: {
      partner: "Otsime usaldusväärseid edasimüüjaid riigis {country} ja {company} sobiks selleks hästi.",
      shop: "Pakume ettevõttele {company} Saksa Divinoli õlisid sortimenti — premium-kvaliteet parema hinna ja marginaaliga.",
      user: "Pakume ettevõttele {company} otse õlide ja määrdeainete tarnet — Saksa kvaliteet soodsa hinnaga.",
    },
    bullets: [
      "Toodetud Saksamaal alates 1866. aastast, pereettevõte Zeller+Gmelin",
      "Täielik valik: mootoriõlid (VW, MB, BMW, Ford jt heakskiidud), käigukastiõlid, määrded, hüdraulika- ja põllumajandusõlid",
      "Pakendid 1 L kuni 200 L vaatide ja 1000 L konteineriteni",
      "Tehnilised ja ohutuskaardid, abi toote valikul",
    ],
    offer: { partner: "Pakume edasimüüja hindu, koolitust, turundusmaterjale ja näidiseid.", shop: "Pakume jaemüügi hindu, väikest esimest tellimust ja riiulimaterjale.", user: "Pakume B2B hindu ja tarnet otse teie juurde." },
    cta: "Kas teil oleks sel nädalal aega lühikeseks kõneks? Saadan hea meelega hinnakirja ja kataloogi.",
    short: {
      partner: "Otsime Divinoli (Saksamaa, aastast 1866) edasimüüjat — kas see huvitaks ettevõtet {company}? Saadan hea meelega hinnad ja kataloogi.",
      shop: "Kas {company} oleks huvitatud Saksa Divinoli õlidest hea marginaaliga? Saadan hea meelega hinnad ja kataloogi.",
      user: "Kas {company} oleks huvitatud Saksa Divinoli õlidest B2B hindadega ja tarnega? Saadan hea meelega pakkumise.",
    },
    bye: "Lugupidamisega,",
  },
  fi: {
    subject: { partner: "Yhteistyö: Divinol-voiteluaineet (Saksa, vuodesta 1866) — {company}", shop: "Divinol-öljyt valikoimaanne — {company}", user: "Divinol-öljyt ja -voiteluaineet yritykselle {company}" },
    hi: (c) => (c ? `Hei ${c},` : "Hei,"),
    intro: "Olen Arnis yrityksestä SIA Elama — Divinolin (Zeller+Gmelin, Saksa) virallinen edustaja Latviassa.",
    pitch: {
      partner: "Etsimme luotettavia jakelukumppaneita ja {company} vaikuttaa sopivalta.",
      shop: "Tarjoamme yritykselle {company} saksalaisia Divinol-öljyjä valikoimaan — premium-laatu paremmalla hinnalla ja katteella.",
      user: "Tarjoamme yritykselle {company} öljyt ja voiteluaineet suoraan — saksalaista laatua edulliseen hintaan.",
    },
    bullets: [
      "Valmistettu Saksassa vuodesta 1866, perheyritys Zeller+Gmelin",
      "Laaja valikoima: moottoriöljyt (VW, MB, BMW, Ford ym. hyväksynnät), vaihteistoöljyt, rasvat, hydrauli- ja maatalousöljyt",
      "Pakkaukset 1 litrasta 200 litran tynnyreihin ja 1000 litran kontteihin",
      "Tekniset ja käyttöturvallisuustiedotteet, apu tuotevalinnassa",
    ],
    offer: { partner: "Tarjoamme jälleenmyyjähinnat, koulutusta, markkinointimateriaalia ja näytteitä.", shop: "Tarjoamme vähittäiskauppahinnat, pienen ensitilauksen ja hyllymateriaalit.", user: "Tarjoamme B2B-hinnat ja toimituksen suoraan teille." },
    cta: "Olisiko teillä aikaa lyhyelle puhelulle tällä viikolla? Lähetän mielelläni hinnaston ja luettelon.",
    short: {
      partner: "Etsimme Divinol-jälleenmyyjää (Saksa, vuodesta 1866) — kiinnostaisiko tämä yritystä {company}? Lähetän mielelläni hinnat ja luettelon.",
      shop: "Kiinnostaisivatko saksalaiset Divinol-öljyt hyvällä katteella yritystä {company}? Lähetän mielelläni hinnat ja luettelon.",
      user: "Kiinnostaisivatko saksalaiset Divinol-öljyt B2B-hinnoin ja toimituksella yritystä {company}? Lähetän mielelläni tarjouksen.",
    },
    bye: "Ystävällisin terveisin,",
  },
  sv: {
    subject: { partner: "Samarbete: Divinol smörjmedel (Tyskland, sedan 1866) — {company}", shop: "Divinol oljor i ert sortiment — {company}", user: "Divinol oljor och smörjmedel till {company}" },
    hi: (c) => (c ? `Hej ${c},` : "Hej,"),
    intro: "Jag heter Arnis och kommer från SIA Elama — officiell representant för Divinol (Zeller+Gmelin, Tyskland) i Lettland.",
    pitch: {
      partner: "Vi söker pålitliga distributionspartner och {company} verkar passa mycket bra.",
      shop: "Vi vill erbjuda {company} tyska Divinol-oljor till ert sortiment — premiumkvalitet med bättre pris och marginal.",
      user: "Vi vill leverera oljor och smörjmedel direkt till {company} — tysk kvalitet till ett konkurrenskraftigt pris.",
    },
    bullets: [
      "Tillverkat i Tyskland sedan 1866 av familjeföretaget Zeller+Gmelin",
      "Komplett sortiment: motoroljor (VW, MB, BMW, Ford m.fl. godkännanden), växellådsoljor, fetter, hydraul- och lantbruksoljor",
      "Förpackningar från 1 L upp till 200 L fat och 1000 L IBC",
      "Tekniska datablad och säkerhetsdatablad, hjälp med produktval",
    ],
    offer: { partner: "Vi kan erbjuda distributörspriser, utbildning, marknadsmaterial och prover.", shop: "Vi kan erbjuda butikspriser, en liten första order och hyllmaterial.", user: "Vi kan erbjuda B2B-priser och leverans direkt till er." },
    cta: "Har ni tid för ett kort samtal den här veckan? Jag skickar gärna prislista och katalog.",
    short: {
      partner: "Vi söker en Divinol-distributör (Tyskland, sedan 1866) — skulle det intressera {company}? Jag skickar gärna priser och katalog.",
      shop: "Skulle {company} vara intresserade av tyska Divinol-oljor med god marginal? Jag skickar gärna priser och katalog.",
      user: "Skulle {company} vara intresserade av tyska Divinol-oljor till B2B-priser med leverans? Jag skickar gärna en offert.",
    },
    bye: "Med vänliga hälsningar,",
  },
  nb: {
    subject: { partner: "Samarbeid: Divinol smøremidler (Tyskland, siden 1866) — {company}", shop: "Divinol oljer i deres sortiment — {company}", user: "Divinol oljer og smøremidler til {company}" },
    hi: (c) => (c ? `Hei ${c},` : "Hei,"),
    intro: "Jeg heter Arnis og kommer fra SIA Elama — offisiell representant for Divinol (Zeller+Gmelin, Tyskland) i Latvia.",
    pitch: {
      partner: "Divinol har i dag ingen distributør i Norge, og vi ser etter en pålitelig partner — {company} virker som en god match.",
      shop: "Vi ønsker å tilby {company} tyske Divinol-oljer i sortimentet — premiumkvalitet med bedre pris og margin.",
      user: "Vi ønsker å levere oljer og smøremidler direkte til {company} — tysk kvalitet til en konkurransedyktig pris.",
    },
    bullets: [
      "Produsert i Tyskland siden 1866 av familiebedriften Zeller+Gmelin",
      "Komplett utvalg: motoroljer (VW, MB, BMW, Ford m.fl. godkjenninger), giroljer, fett, hydraulikk- og landbruksoljer",
      "Emballasje fra 1 L opp til 200 L fat og 1000 L IBC",
      "Tekniske datablad og sikkerhetsdatablad, hjelp med produktvalg",
    ],
    offer: { partner: "Vi kan tilby distributørpriser, opplæring, markedsmateriell og prøver.", shop: "Vi kan tilby butikkpriser, en liten første ordre og hyllemateriell.", user: "Vi kan tilby B2B-priser og levering direkte til dere." },
    cta: "Har dere tid til en kort samtale denne uken? Jeg sender gjerne prisliste og katalog.",
    short: {
      partner: "Divinol (Tyskland, siden 1866) har ingen distributør i Norge ennå — kunne det interessere {company}? Jeg sender gjerne priser og katalog.",
      shop: "Kunne {company} være interessert i tyske Divinol-oljer med god margin? Jeg sender gjerne priser og katalog.",
      user: "Kunne {company} være interessert i tyske Divinol-oljer til B2B-priser med levering? Jeg sender gjerne et tilbud.",
    },
    bye: "Med vennlig hilsen,",
  },
  da: {
    subject: { partner: "Samarbejde: Divinol smøremidler (Tyskland, siden 1866) — {company}", shop: "Divinol olier i jeres sortiment — {company}", user: "Divinol olier og smøremidler til {company}" },
    hi: (c) => (c ? `Hej ${c},` : "Hej,"),
    intro: "Mit navn er Arnis fra SIA Elama — officiel repræsentant for Divinol (Zeller+Gmelin, Tyskland) i Letland.",
    pitch: {
      partner: "Divinol har i dag ingen distributør i Danmark, og vi søger en pålidelig partner — {company} ser ud til at passe rigtig godt.",
      shop: "Vi vil gerne tilbyde {company} tyske Divinol-olier til jeres sortiment — premiumkvalitet med bedre pris og avance.",
      user: "Vi vil gerne levere olier og smøremidler direkte til {company} — tysk kvalitet til en konkurrencedygtig pris.",
    },
    bullets: [
      "Produceret i Tyskland siden 1866 af familievirksomheden Zeller+Gmelin",
      "Komplet sortiment: motorolier (VW, MB, BMW, Ford m.fl. godkendelser), gearolier, fedt, hydraulik- og landbrugsolier",
      "Emballage fra 1 L op til 200 L tønder og 1000 L IBC",
      "Tekniske datablade og sikkerhedsdatablade, hjælp til produktvalg",
    ],
    offer: { partner: "Vi kan tilbyde distributørpriser, træning, markedsføringsmateriale og prøver.", shop: "Vi kan tilbyde butikspriser, en lille første ordre og hyldemateriale.", user: "Vi kan tilbyde B2B-priser og levering direkte til jer." },
    cta: "Har I tid til en kort samtale i denne uge? Jeg sender gerne prisliste og katalog.",
    short: {
      partner: "Divinol (Tyskland, siden 1866) har endnu ingen distributør i Danmark — kunne det interessere {company}? Jeg sender gerne priser og katalog.",
      shop: "Kunne {company} være interesseret i tyske Divinol-olier med god avance? Jeg sender gerne priser og katalog.",
      user: "Kunne {company} være interesseret i tyske Divinol-olier til B2B-priser med levering? Jeg sender gerne et tilbud.",
    },
    bye: "Med venlig hilsen,",
  },
  de: {
    subject: { partner: "Partnerschaft: Divinol Schmierstoffe (seit 1866) — {company}", shop: "Divinol Öle für Ihr Sortiment — {company}", user: "Divinol Öle und Schmierstoffe für {company}" },
    hi: (c) => (c ? `Sehr geehrte/r ${c},` : "Sehr geehrte Damen und Herren,"),
    intro: "mein Name ist Arnis, SIA Elama — offizieller Vertreter von Divinol (Zeller+Gmelin, Eislingen) in Lettland.",
    pitch: {
      partner: "Wir suchen zuverlässige Vertriebspartner in {country}, und {company} passt sehr gut in dieses Profil.",
      shop: "Wir möchten {company} Divinol-Öle für Ihr Sortiment anbieten — Premiumqualität mit besserem Preis und besserer Marge.",
      user: "Wir möchten {company} direkt mit Ölen und Schmierstoffen beliefern — deutsche Qualität zu einem attraktiven Preis.",
    },
    bullets: [
      "Hergestellt in Deutschland seit 1866 vom Familienunternehmen Zeller+Gmelin",
      "Komplettes Sortiment: Motorenöle (VW-, MB-, BMW-, Ford- u.a. Freigaben), Getriebeöle, Fette, Hydraulik- und Landmaschinenöle",
      "Gebinde von 1 L bis 200-L-Fass und 1000-L-IBC",
      "Technische Datenblätter und Sicherheitsdatenblätter, Unterstützung bei der Produktauswahl",
    ],
    offer: { partner: "Wir bieten Händlerpreise, Schulungen, Marketingmaterial und Muster.", shop: "Wir bieten Händlerkonditionen, eine kleine Erstbestellung und Regalmaterial.", user: "Wir bieten B2B-Preise und Lieferung direkt zu Ihnen." },
    cta: "Hätten Sie diese Woche Zeit für ein kurzes Telefonat? Gerne sende ich Ihnen Preisliste und Katalog.",
    short: {
      partner: "Wir suchen einen Divinol-Vertriebspartner (seit 1866) in {country} — wäre das für {company} interessant? Gerne sende ich Händlerpreise und Katalog.",
      shop: "Wären Divinol-Öle mit guter Marge für {company} interessant? Gerne sende ich Preise und Katalog.",
      user: "Wären Divinol-Öle zu B2B-Preisen mit Lieferung für {company} interessant? Gerne sende ich ein Angebot.",
    },
    bye: "Mit freundlichen Grüßen",
  },
  fr: {
    subject: { partner: "Partenariat : lubrifiants Divinol (Allemagne, depuis 1866) — {company}", shop: "Huiles Divinol pour votre magasin — {company}", user: "Huiles et lubrifiants Divinol pour {company}" },
    hi: (c) => (c ? `Bonjour ${c},` : "Bonjour,"),
    intro: "Je m'appelle Arnis, de SIA Elama — représentant officiel de Divinol (Zeller+Gmelin, Allemagne) en Lettonie.",
    pitch: {
      partner: "Nous recherchons des partenaires de distribution fiables en {country}, et {company} correspond parfaitement à ce profil.",
      shop: "Nous souhaitons proposer à {company} les huiles allemandes Divinol pour votre gamme — qualité premium avec un meilleur prix et une meilleure marge.",
      user: "Nous souhaitons fournir directement {company} en huiles et lubrifiants — qualité allemande à un prix compétitif.",
    },
    bullets: [
      "Fabriqué en Allemagne depuis 1866 par l'entreprise familiale Zeller+Gmelin",
      "Gamme complète : huiles moteur (homologations VW, MB, BMW, Ford…), huiles de transmission, graisses, huiles hydrauliques et agricoles",
      "Conditionnements de 1 L jusqu'aux fûts de 200 L et IBC de 1000 L",
      "Fiches techniques et fiches de sécurité, aide au choix des produits",
    ],
    offer: { partner: "Nous proposons des prix distributeur, une formation, du matériel marketing et des échantillons.", shop: "Nous proposons des prix revendeur, une petite première commande et du matériel de présentation.", user: "Nous proposons des prix B2B et la livraison directement chez vous." },
    cta: "Auriez-vous un moment pour un court appel cette semaine ? Je vous envoie volontiers notre tarif et notre catalogue.",
    short: {
      partner: "Nous recherchons un distributeur Divinol (Allemagne, depuis 1866) en {country} — cela pourrait-il intéresser {company} ? Je vous envoie volontiers tarifs et catalogue.",
      shop: "Les huiles allemandes Divinol avec une bonne marge pourraient-elles intéresser {company} ? Je vous envoie volontiers tarifs et catalogue.",
      user: "Les huiles Divinol à prix B2B avec livraison pourraient-elles intéresser {company} ? Je vous envoie volontiers une offre.",
    },
    bye: "Cordialement,",
  },
  es: {
    subject: { partner: "Colaboración: lubricantes Divinol (Alemania, desde 1866) — {company}", shop: "Aceites Divinol para su tienda — {company}", user: "Aceites y lubricantes Divinol para {company}" },
    hi: (c) => (c ? `Estimado/a ${c}:` : "Buenos días:"),
    intro: "Me llamo Arnis, de SIA Elama — representante oficial de Divinol (Zeller+Gmelin, Alemania) en Letonia.",
    pitch: {
      partner: "Buscamos distribuidores fiables y {company} encaja muy bien en ese perfil.",
      shop: "Queremos ofrecer a {company} los aceites alemanes Divinol para su gama — calidad premium con mejor precio y margen.",
      user: "Queremos suministrar directamente a {company} aceites y lubricantes — calidad alemana a un precio competitivo.",
    },
    bullets: [
      "Fabricado en Alemania desde 1866 por la empresa familiar Zeller+Gmelin",
      "Gama completa: aceites de motor (homologaciones VW, MB, BMW, Ford…), aceites de transmisión, grasas, aceites hidráulicos y agrícolas",
      "Envases desde 1 L hasta bidones de 200 L e IBC de 1000 L",
      "Fichas técnicas y de seguridad, ayuda en la selección de productos",
    ],
    offer: { partner: "Ofrecemos precios de distribuidor, formación, material de marketing y muestras.", shop: "Ofrecemos precios de tienda, un primer pedido pequeño y material de lineal.", user: "Ofrecemos precios B2B y entrega directa en sus instalaciones." },
    cta: "¿Tendría tiempo para una breve llamada esta semana? Con gusto le envío nuestra tarifa y catálogo.",
    short: {
      partner: "Buscamos distribuidor de Divinol (Alemania, desde 1866) — ¿podría interesar a {company}? Con gusto le envío precios y catálogo.",
      shop: "¿Le interesarían a {company} los aceites alemanes Divinol con buen margen? Con gusto le envío precios y catálogo.",
      user: "¿Le interesarían a {company} los aceites Divinol a precios B2B con entrega? Con gusto le envío una oferta.",
    },
    bye: "Un cordial saludo,",
  },
  pt: {
    subject: { partner: "Parceria: lubrificantes Divinol (Alemanha, desde 1866) — {company}", shop: "Óleos Divinol para a sua loja — {company}", user: "Óleos e lubrificantes Divinol para {company}" },
    hi: (c) => (c ? `Caro/a ${c},` : "Bom dia,"),
    intro: "Chamo-me Arnis, da SIA Elama — representante oficial da Divinol (Zeller+Gmelin, Alemanha) na Letónia.",
    pitch: {
      partner: "Procuramos distribuidores de confiança e a {company} enquadra-se muito bem neste perfil.",
      shop: "Gostaríamos de oferecer à {company} os óleos alemães Divinol para a sua gama — qualidade premium com melhor preço e margem.",
      user: "Gostaríamos de fornecer diretamente à {company} óleos e lubrificantes — qualidade alemã a um preço competitivo.",
    },
    bullets: [
      "Fabricado na Alemanha desde 1866 pela empresa familiar Zeller+Gmelin",
      "Gama completa: óleos de motor (homologações VW, MB, BMW, Ford…), óleos de transmissão, massas, óleos hidráulicos e agrícolas",
      "Embalagens de 1 L até bidões de 200 L e IBC de 1000 L",
      "Fichas técnicas e de segurança, apoio na escolha dos produtos",
    ],
    offer: { partner: "Oferecemos preços de distribuidor, formação, material de marketing e amostras.", shop: "Oferecemos preços de loja, uma primeira encomenda pequena e material de linear.", user: "Oferecemos preços B2B e entrega direta nas suas instalações." },
    cta: "Teria disponibilidade para uma breve chamada esta semana? Terei todo o gosto em enviar a nossa tabela de preços e catálogo.",
    short: {
      partner: "Procuramos um distribuidor Divinol (Alemanha, desde 1866) — poderia interessar à {company}? Terei gosto em enviar preços e catálogo.",
      shop: "Os óleos alemães Divinol com boa margem poderiam interessar à {company}? Terei gosto em enviar preços e catálogo.",
      user: "Os óleos Divinol a preços B2B com entrega poderiam interessar à {company}? Terei gosto em enviar uma proposta.",
    },
    bye: "Com os melhores cumprimentos,",
  },
};

const COUNTRY_IN: Record<string, Record<string, string>> = {
  en: { NO: "Norway", DK: "Denmark", IS: "Iceland", BE: "Belgium", LU: "Luxembourg", AT: "Austria", GB: "the UK", IE: "Ireland", GR: "Greece", CY: "Cyprus", MT: "Malta", MD: "Moldova", LV: "Latvia", EE: "Estonia", FI: "Finland", SE: "Sweden", ES: "Spain", PT: "Portugal", FR: "France", DE: "Germany", NL: "the Netherlands" },
  lv: { NO: "Norvēģijā", DK: "Dānijā", IS: "Islandē", BE: "Beļģijā", AT: "Austrijā", GB: "Lielbritānijā", IE: "Īrijā", GR: "Grieķijā", LV: "Latvijā", EE: "Igaunijā", FI: "Somijā", SE: "Zviedrijā", ES: "Spānijā", PT: "Portugālē" },
  et: { EE: "Eestis", LV: "Lätis" },
  de: { AT: "Österreich", DE: "Deutschland", BE: "Belgien", LU: "Luxemburg", CH: "der Schweiz" },
  fr: { BE: "Belgique", LU: "Luxembourg", FR: "France" },
};

export type Sender = { name: string; company: string; phone: string; email: string; web: string };
export const DEFAULT_SENDER: Sender = { name: "Arnis Sugako", company: "SIA Elama — Divinol", phone: "+371 26556099", email: "elama@elama.lv", web: "www.divinol.lv" };

export function generateEmail(opts: {
  lang: string;
  company: string;
  country: string;
  segment: string;
  contact?: string | null;
  style: "full" | "short";
  sender: Sender;
}) {
  const t = L[opts.lang] ?? L.en;
  const k = segmentKind(opts.segment);
  const country = COUNTRY_IN[opts.lang]?.[opts.country] ?? COUNTRY_IN.en[opts.country] ?? opts.country;
  const fill = (s: string) => s.replaceAll("{company}", opts.company).replaceAll("{country}", country);
  const sig = [opts.sender.name, opts.sender.company, opts.sender.phone, opts.sender.email, opts.sender.web].filter(Boolean).join("\n");
  const subject = fill(t.subject[k]);
  const body =
    opts.style === "short"
      ? [t.hi(opts.contact ?? null), "", `${t.intro} ${fill(t.short[k])}`, "", t.bye, sig].join("\n")
      : [t.hi(opts.contact ?? null), "", t.intro, fill(t.pitch[k]), "", ...t.bullets.map((b) => `• ${b}`), "", fill(t.offer[k]), t.cta, "", t.bye, sig].join("\n");
  return { subject, body };
}
