import { siteConfig } from "@/config/site";

/**
 * Industry pages map the live Shopify catalog by collection handle,
 * product type, and tag. Set constraints are combined with AND.
 * Values inside one constraint match with OR.
 * Public copy may quote a listing. It must not name a supplier brand
 * or add a certification the listing does not state.
 */

export interface IndustrySource {
  collections: string[];
  productTypes?: string[];
  tags?: string[];
  handles?: string[];
  limit: number;
}

export interface IndustryFaq {
  question: string;
  answer: string;
}

export interface IndustryPainPoint {
  title: string;
  body: string;
}

export interface Industry {
  slug: string;
  name: string;
  summary: string;
  description: string;
  headlineLead: string;
  headlineAccent: string;
  lede: string;
  painPoints: IndustryPainPoint[];
  sources: IndustrySource[];
  faqs: IndustryFaq[];
}

export const COMPANY_OFFERING =
  "Uncut Packaging sells consumables to large food and beverage companies: shrink wrap, machine and hand tape, labels, PPE, janitorial supplies, and thermal transfer overprint ribbons.";

export const PLANT_THEMES = [
  "Line uptime",
  "Hygiene",
  "Labeling and coding",
  "Palletizing",
  "Worker PPE",
];

const machineAndHandTape: IndustrySource = {
  collections: ["tape"],
  tags: ["Hot Melt", "Machine Tape"],
  limit: 2,
};

const handAcrylic: IndustrySource = {
  collections: ["tape"],
  handles: ["tape-acrylic-hand"],
  limit: 1,
};

const filamentTape: IndustrySource = {
  collections: ["tape"],
  handles: ["tape-filament"],
  limit: 1,
};

const stretchFilm: IndustrySource = {
  collections: ["tape"],
  productTypes: ["Stretch Film"],
  limit: 1,
};

const waterActivatedTape: IndustrySource = {
  collections: ["tape"],
  handles: ["tape-water-activated-paper"],
  limit: 1,
};

const securityTape: IndustrySource = {
  collections: ["tape"],
  handles: ["tape-security-and-fragile"],
  limit: 1,
};

const labels: IndustrySource = {
  collections: ["labels"],
  productTypes: ["Labels"],
  limit: 2,
};

const codingRibbon: IndustrySource = {
  collections: ["ribbon"],
  handles: ["near-edge-wax-resin"],
  limit: 1,
};

const polyApron: IndustrySource = {
  collections: ["aprons-gowns-coats"],
  productTypes: ["Apron"],
  limit: 1,
};

const vinylApron: IndustrySource = {
  collections: ["aprons-gowns-coats"],
  productTypes: ["Vinyl Apron"],
  limit: 1,
};

const hairCovers: IndustrySource = {
  collections: ["head-eye"],
  productTypes: ["Hairnets", "Bouffant", "Beard Covers"],
  limit: 3,
};

const shoeCovers: IndustrySource = {
  collections: ["foot-protection"],
  productTypes: ["Shoe Covers"],
  limit: 1,
};

const foodGloves: IndustrySource = {
  collections: ["gloves"],
  handles: [
    "vinyl-blue-general-purpose-powder-free-gloves",
    "nitrile-gloves-blue-4-5-mil",
  ],
  productTypes: ["Vinyl", "Nitrile Gloves"],
  limit: 2,
};

const meatGloves: IndustrySource = {
  collections: ["gloves"],
  handles: [
    "gloves-chemical-and-flock-lined-gloves",
    "vinyl-blue-general-purpose-powder-free-gloves",
    "nitrile-gloves-blue-4-5-mil",
  ],
  productTypes: ["Chemical and Flock Lined Gloves", "Vinyl", "Nitrile Gloves"],
  limit: 3,
};

const eyewear: IndustrySource = {
  collections: ["head-eye"],
  productTypes: ["Protective Eyewear"],
  limit: 1,
};

const lensCleaning: IndustrySource = {
  collections: ["head-eye"],
  productTypes: ["Lens Cleaning"],
  limit: 1,
};

const tapeLine =
  "Hot melt tape is listed for manual and machine application on light cartons, and the listing says hand and machine rolls are available. Acrylic tape tagged Machine Tape is general-purpose carton tape.";

const handTapeLine =
  "Acrylic Tape - Hand is listed for manual application of light to medium cartons and is sold by the pallet.";

const apronLine =
  "Polyethylene aprons are described as most commonly found in food service and food processing.";

const shoeLine =
  "Shoe covers are described as helping keep dust, dirt, and grime out of sensitive work areas.";

const hairLine =
  "Hairnets, bouffant caps, and beard covers are in the Head & Eye collection.";

const palletLine =
  "Cast machine stretch film is listed as 20 inches by 5,000 feet, 80 gauge, 40 rolls per pallet, with puncture and tear resistance and holding force. Filament tape is described for packaging, palletizing, and unitizing.";

const codeLine =
  "The Near-Edge Wax Resin ribbon lists date, lot, and barcode printing among recommended applications, including flexible packaging.";

const gloveLine =
  "Blue 4.5 mil nitrile says USDA compliant on the listing and names food prep, catering, and kitchens. Blue vinyl powder-free gloves say USDA compliant and name food processing, sanitation, and janitorial services.";

const ribbonCertLine =
  "That same ribbon listing states FDA Listed and deemed food safe under 1935/2004/EC. The wording applies to that ribbon, not to every product on the page.";

export function quoteFaq(): IndustryFaq {
  return {
    question: "How do I request a quote?",
    answer: `Use the quote form or email ${siteConfig.email}. Uncut Packaging was established in ${siteConfig.foundingYear} and is located at ${siteConfig.addressLine}.`,
  };
}

export const INDEX_FAQS: IndustryFaq[] = [
  {
    question: "Which industries have a page?",
    answer:
      "Beverage and bottling, bakery and snack, meat, poultry and seafood, dairy, produce and fresh foods, and co-packers and distribution. Where the catalog has no industry-specific wording, the page says so.",
  },
  {
    question: "Where are janitorial supplies in the catalog?",
    answer:
      "The janitorial supplies page lists blue vinyl powder-free gloves, whose listing names sanitation and janitorial services, and lens cleaning towelettes and 8 oz and 16 oz stations. Paper towels, toilet tissue, and toilet seat covers are quoted by the case. They are not separate product listings.",
  },
  {
    question: "What pallet film is listed?",
    answer:
      "Cast machine stretch film, 20 inches by 5,000 feet, 80 gauge, packed 40 rolls per pallet. Shrink wrap is part of what Uncut Packaging sells; the pallet film title in the current catalog is cast machine stretch film.",
  },
];

export const INDUSTRIES: Industry[] = [
  {
    slug: "beverage-bottling",
    name: "Beverage & Bottling",
    summary:
      "Machine and hand tape, pallet film, date and lot coding, and PPE listings that mention food processing.",
    description:
      "Machine and hand tape, stretch film, labels, thermal transfer overprint ribbons, and PPE for beverage and bottling plants. Uncut Packaging, La Verne, CA.",
    headlineLead: "Beverage & ",
    headlineAccent: "bottling.",
    lede: "Bottling lines lose the hour when the case sealer, the coder, or the pallet wrapper waits on a roll. The catalog below is machine and hand tape, labels, thermal transfer overprint ribbon, cast machine stretch film, and the PPE listings that mention food processing.",
    painPoints: [
      {
        title: "Line uptime",
        body: `${tapeLine} ${handTapeLine}`,
      },
      {
        title: "Hygiene",
        body: `${apronLine} ${shoeLine} ${hairLine}`,
      },
      {
        title: "Labeling and coding",
        body: `Direct thermal and thermal transfer labels are stocked in several sizes. ${codeLine}`,
      },
      { title: "Palletizing", body: palletLine },
      { title: "Worker PPE", body: gloveLine },
    ],
    sources: [
      machineAndHandTape,
      handAcrylic,
      stretchFilm,
      filamentTape,
      labels,
      codingRibbon,
      polyApron,
      hairCovers,
      shoeCovers,
      foodGloves,
    ],
    faqs: [
      {
        question: "Which tape is for a case sealer, and which is for hand use?",
        answer: `${tapeLine} ${handTapeLine}`,
      },
      {
        question: "What does the ribbon listing say about date and lot codes?",
        answer: `${codeLine} ${ribbonCertLine}`,
      },
      {
        question: "Which glove and apron listings mention food plants?",
        answer: `${gloveLine} ${apronLine}`,
      },
    ],
  },
  {
    slug: "bakery-snack",
    name: "Bakery & Snack",
    summary:
      "A ribbon listing that names bakery goods and snack packaging, plus labels, carton tape, and hair covers.",
    description:
      "Labels, thermal transfer overprint ribbon, carton tape, and hygiene supplies for bakery and snack plants. Uncut Packaging, La Verne, CA.",
    headlineLead: "Bakery & ",
    headlineAccent: "snack.",
    lede: "Bakery and snack lines code flexible packaging and seal cases on the same shift. The Near-Edge Wax Resin ribbon lists snack, food and candy, and bakery goods among recommended applications, with date, lot, and barcode printing.",
    painPoints: [
      {
        title: "Line uptime",
        body: `${tapeLine} ${handTapeLine}`,
      },
      {
        title: "Hygiene",
        body: `${hairLine} ${shoeLine} ${apronLine}`,
      },
      {
        title: "Labeling and coding",
        body: "The Near-Edge Wax Resin listing names snack, food and candy, and bakery goods, plus date, lot, and barcode printing on flexible packaging. Label titles in the catalog include both direct thermal and thermal transfer. Thermal transfer labels are the ones used with thermal transfer overprint ribbon.",
      },
      { title: "Palletizing", body: palletLine },
      { title: "Worker PPE", body: `${gloveLine} ${hairLine}` },
    ],
    sources: [
      codingRibbon,
      labels,
      machineAndHandTape,
      handAcrylic,
      stretchFilm,
      filamentTape,
      polyApron,
      hairCovers,
      shoeCovers,
      foodGloves,
    ],
    faqs: [
      {
        question: "Which product mentions bakery goods?",
        answer: `The Near-Edge Wax Resin listing names snack, food and candy, and bakery goods among recommended applications, plus high-speed printing and flexible packaging. ${ribbonCertLine}`,
      },
      {
        question: "Do the labels need ribbon?",
        answer:
          "The label catalog includes direct thermal and thermal transfer labels. Thermal transfer labels are the ones paired with thermal transfer overprint ribbon. Direct thermal labels are a separate listing.",
      },
      {
        question: "What hygiene items are mapped here?",
        answer: `${hairLine} ${shoeLine} ${apronLine}`,
      },
    ],
  },
  {
    slug: "meat-poultry-seafood",
    name: "Meat, Poultry & Seafood",
    summary:
      "Vinyl aprons and gloves whose listings name meat processing, plus hair covers, shoe covers, and pack-out supplies.",
    description:
      "Vinyl aprons and gloves whose listings name meat processing, plus hair covers, shoe covers, tape, and labels. Uncut Packaging, La Verne, CA.",
    headlineLead: "Meat, poultry & ",
    headlineAccent: "seafood.",
    lede: "Vinyl apron listings say they are most commonly found in meat processing. The catalog does not name poultry or seafood as separate uses. Hair covers, shoe covers, and gloves described for food processing sit alongside those aprons, with carton tape, labels, and pallet film for pack-out.",
    painPoints: [
      {
        title: "Line uptime",
        body: tapeLine,
      },
      {
        title: "Hygiene",
        body: "Vinyl aprons are described as most commonly found in meat processing. They are listed in white, yellow, green, and blue, from 6 mil to 35 mil. Chemical and flock-lined gloves say high-volume food service, including meat processing plants, can benefit from resistance to animal fats.",
      },
      {
        title: "Labeling and coding",
        body: `Case and pack labels are in the label collection. ${codeLine}`,
      },
      { title: "Palletizing", body: palletLine },
      {
        title: "Worker PPE",
        body: `${gloveLine} Chemical and flock-lined gloves are included because the listing names meat processing plants.`,
      },
    ],
    sources: [
      vinylApron,
      meatGloves,
      hairCovers,
      shoeCovers,
      polyApron,
      machineAndHandTape,
      stretchFilm,
      filamentTape,
      labels,
      codingRibbon,
    ],
    faqs: [
      {
        question: "What does the catalog say about meat processing?",
        answer:
          "Vinyl aprons are described as most commonly found in meat processing, in white, yellow, green, and blue, from 6 mil to 35 mil. Chemical and flock-lined gloves say high-volume food service, including meat processing plants, can benefit from resistance to animal fats.",
      },
      {
        question: "Does any listing name poultry or seafood?",
        answer:
          "No. The published listings call out meat processing. They do not name poultry or seafood. The other items here are hairnets, bouffant caps, beard covers, shoe covers, and gloves whose own text mentions food processing or food prep.",
      },
      {
        question: "Where does the USDA wording come from?",
        answer: `${gloveLine} Those sentences are on those glove listings. They are not a site-wide certification.`,
      },
    ],
  },
  {
    slug: "dairy",
    name: "Dairy",
    summary:
      "No dairy-only collection. Tape listed for indirect food contact, hygiene covers, and coding supplies from the current catalog.",
    description:
      "Packaging and hygiene supplies for dairy plants from the current catalog, including tape listed for indirect food contact. Uncut Packaging, La Verne, CA.",
    headlineLead: "Dairy ",
    headlineAccent: "processing.",
    lede: "The catalog does not use the word dairy, and this page does not add a dairy certification. It maps tape, labels, coding ribbon, pallet film, and the hygiene items whose listings mention food processing, food prep, or indirect food contact.",
    painPoints: [
      {
        title: "Line uptime",
        body: `${tapeLine} Water-activated paper tape is listed for hand or machine application on light to medium cartons, and the listing says it is FDA approved for indirect food contact.`,
      },
      {
        title: "Hygiene",
        body: `${shoeLine} ${apronLine} ${hairLine}`,
      },
      {
        title: "Labeling and coding",
        body: `Labels are stocked in direct thermal and thermal transfer sizes. ${codeLine}`,
      },
      { title: "Palletizing", body: palletLine },
      {
        title: "Worker PPE",
        body: `${gloveLine} Nothing on those listings says they are dairy-rated.`,
      },
    ],
    sources: [
      waterActivatedTape,
      machineAndHandTape,
      stretchFilm,
      filamentTape,
      labels,
      codingRibbon,
      polyApron,
      hairCovers,
      shoeCovers,
      foodGloves,
    ],
    faqs: [
      {
        question: "Is there a dairy collection?",
        answer:
          "No. Nothing in the current catalog uses the word dairy. Food-safety lines on this page are taken from individual listings. They are not a dairy-plant certification.",
      },
      {
        question: "Which listing mentions indirect food contact?",
        answer:
          "Water-activated paper tape. The listing says it is FDA approved for indirect food contact, for hand or machine application on light to medium cartons.",
      },
      {
        question: "What hygiene items are actually stocked?",
        answer: `${shoeLine} ${apronLine} ${hairLine}`,
      },
    ],
  },
  {
    slug: "produce-fresh-foods",
    name: "Produce & Fresh Foods",
    summary:
      "Hand tape listed as agricultural tape, aprons described for food processing, and pack-out film, labels, and PPE.",
    description:
      "Hand tape listed as agricultural tape, aprons for food processing, stretch film, labels, and PPE. Uncut Packaging, La Verne, CA.",
    headlineLead: "Produce & ",
    headlineAccent: "fresh foods.",
    lede: "The hand-applied acrylic tape listing describes agricultural tape for hand sealing of medium-weight cartons, and label-protection tape for securing labels and documents to a box. Polyethylene aprons are described as most commonly found in food service and food processing. The catalog does not name a produce-only line.",
    painPoints: [
      {
        title: "Line uptime",
        body: `Acrylic Tape - Hand is described as agricultural tape for manual application and is sold by the pallet. ${tapeLine}`,
      },
      {
        title: "Hygiene",
        body: `${shoeLine} ${apronLine} ${hairLine}`,
      },
      {
        title: "Labeling and coding",
        body: `The same hand-tape listing includes label-protection tape for securing labels and documents to a box. ${codeLine}`,
      },
      { title: "Palletizing", body: palletLine },
      { title: "Worker PPE", body: gloveLine },
    ],
    sources: [
      handAcrylic,
      polyApron,
      shoeCovers,
      foodGloves,
      hairCovers,
      machineAndHandTape,
      stretchFilm,
      filamentTape,
      labels,
      waterActivatedTape,
      codingRibbon,
    ],
    faqs: [
      {
        question: "Does the catalog name produce or fresh-cut?",
        answer:
          "No. It does not use those words. The closest listing text is the hand acrylic tape, which describes agricultural tape for hand sealing medium-weight cartons, sold by the pallet.",
      },
      {
        question: "What else on that tape listing is about labels?",
        answer:
          "It includes label-protection tape for securing labels and documents to a box. Separate label products, direct thermal and thermal transfer, are mapped here as well.",
      },
      {
        question: "Which apron listing mentions food processing?",
        answer: apronLine,
      },
    ],
  },
  {
    slug: "co-packers-distribution",
    name: "Co-packers & Distribution",
    summary:
      "Carton tape, pallet film, labels, coding ribbon, and the glove listing that names janitorial services.",
    description:
      "Machine and hand tape, pallet film, labels, coding ribbon, and PPE for co-packers and distribution. Uncut Packaging, La Verne, CA.",
    headlineLead: "Co-packers & ",
    headlineAccent: "distribution.",
    lede: "Co-pack and distribution floors switch pack patterns more than they switch products: machine and hand tape, a pallet load, a label, a code. Janitorial supplies have their own page. The blue vinyl glove listing names sanitation and janitorial services, next to food processing.",
    painPoints: [
      {
        title: "Line uptime",
        body: `${tapeLine} Security and fragile tape is listed for manual and machine application on medium-weight cartons. Water-activated paper tape is listed for hand or machine application, and the listing says it is FDA approved for indirect food contact.`,
      },
      {
        title: "Hygiene",
        body: `${shoeLine} Blue vinyl powder-free gloves name sanitation and janitorial services on the listing.`,
      },
      {
        title: "Labeling and coding",
        body: `Labels cover direct thermal and thermal transfer sizes. ${codeLine}`,
      },
      { title: "Palletizing", body: palletLine },
      {
        title: "Worker PPE",
        body: "The protective eyewear listing says it is a line of ANSI approved safety glasses. Lens cleaning is listed as towelettes and as 8 oz and 16 oz stations. Glove wording is on the blue vinyl and blue 4.5 mil nitrile listings.",
      },
    ],
    sources: [
      machineAndHandTape,
      handAcrylic,
      securityTape,
      waterActivatedTape,
      filamentTape,
      stretchFilm,
      labels,
      codingRibbon,
      foodGloves,
      shoeCovers,
      eyewear,
      lensCleaning,
    ],
    faqs: [
      {
        question: "What is mapped for a co-packer or a warehouse?",
        answer: `${tapeLine} ${palletLine} Security and fragile tape is listed for manual and machine application on medium-weight cartons.`,
      },
      {
        question: "Is there a janitorial collection?",
        answer:
          "Yes. The janitorial supplies page lists blue vinyl powder-free gloves, whose listing names sanitation and janitorial services, and lens cleaning towelettes and stations. Paper towels, toilet tissue, and other janitorial items are quoted by the case.",
      },
      {
        question: "What does the eyewear listing say?",
        answer:
          "Protective eyewear is described as a line of ANSI approved safety glasses, with smoked and clear lenses. That sentence is on the eyewear listing.",
      },
    ],
  },
];

const SUPPLIER_BRAND =
  /\b(qspac|safety[-\s]?zone|showa|dynic|lifeguard|dupont|sirius)\b/i;

export function containsSupplierBrand(value: string): boolean {
  return SUPPLIER_BRAND.test(value);
}

function assertPublicCopy(label: string, value: string): void {
  if (containsSupplierBrand(value)) {
    throw new Error(`Supplier brand in public industry copy (${label}).`);
  }
}

function auditIndustryCopy(): void {
  assertPublicCopy("offering", COMPANY_OFFERING);

  for (const faq of INDEX_FAQS) {
    assertPublicCopy(faq.question, `${faq.question} ${faq.answer}`);
  }

  for (const industry of INDUSTRIES) {
    const blob = [
      industry.name,
      industry.summary,
      industry.description,
      industry.lede,
      industry.headlineLead,
      industry.headlineAccent,
      ...industry.painPoints.flatMap((point) => [point.title, point.body]),
      ...industry.faqs.flatMap((faq) => [faq.question, faq.answer]),
    ].join("\n");

    assertPublicCopy(industry.slug, blob);
  }
}

auditIndustryCopy();

export function getIndustry(slug: string): Industry | undefined {
  return INDUSTRIES.find((industry) => industry.slug === slug);
}
