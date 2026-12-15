/**
 * Buyer-facing category pages. Product grids come from the Shopify catalog.
 * Paper towels, toilet tissue, and toilet seat covers are quoted by the case;
 * they are not separate Shopify listings.
 */
export interface BuyerCategory {
  handle: string;
  /** Visible H1 and breadcrumb label. */
  label: string;
  /** Title before the site name is appended. */
  title: string;
  description: string;
  intro: string;
  tagline: string;
  icon?: string;
  /** Empty grid is expected. The page asks for a quote. */
  quoteOnly?: boolean;
}

export const BUYER_CATEGORIES: BuyerCategory[] = [
  {
    handle: "stretch-shrink-film",
    label: "Stretch and shrink film",
    title: "Stretch & Shrink Film, La Verne",
    description:
      "Cast machine stretch film and shrink wrap from Uncut Packaging in La Verne, CA. Delivery across Southern California.",
    intro:
      "Uncut Packaging supplies stretch film and shrink wrap from our warehouse in La Verne, California. The catalog lists cast machine stretch film, 20 inches by 5,000 feet, 80 gauge, packed 40 rolls per pallet. Ask us for shrink wrap if you do not see the size you run. We deliver in Southern California and keep popular items in stock.",
    tagline: "Pallet film and shrink wrap.",
    icon: "/icons/icon-shrink-film.png",
  },
  {
    handle: "machine-hand-tape",
    label: "Machine and hand tape",
    title: "Machine & Hand Tape, La Verne",
    description:
      "Machine and hand carton tape from Uncut Packaging in La Verne, CA, including hot melt and acrylic tape.",
    intro:
      "Machine and hand tape for cartons, from Uncut Packaging in La Verne. Hot melt tape is listed for hand and machine rolls, and acrylic tape is listed for machine use and for hand application. The list below also includes filament, water-activated paper, and other carton tapes. We deliver in Southern California and keep popular items in stock.",
    tagline: "Carton tape for hand or machine.",
    icon: "/icons/icon-tape.png",
  },
  {
    handle: "labels",
    label: "Direct thermal and thermal transfer labels",
    title: "Direct & Thermal Transfer Labels",
    description:
      "Direct thermal and thermal transfer labels from Uncut Packaging in La Verne, CA. Pair thermal transfer labels with thermal transfer overprint ribbons.",
    intro:
      "Direct thermal and thermal transfer labels for plants and warehouses, from La Verne. Sizes in the catalog include 2 by 4, 2 by 9, 2.5 by 3, 3 by 1, 3 by 4, 4 by 5, and 4 by 6. Thermal transfer labels are the ones used with thermal transfer overprint ribbons. We keep popular items in stock and deliver in Southern California.",
    tagline: "Direct thermal and thermal transfer.",
    icon: "/icons/icon-labels.png",
  },
  {
    handle: "ppe",
    label: "PPE supplies",
    title: "PPE for Food Plants in La Verne",
    description:
      "PPE from Uncut Packaging in La Verne, CA: gloves, aprons, gowns, shoe covers, hairnets, eyewear, and respirators.",
    intro:
      "PPE for food plants and other workplaces, supplied from La Verne, California. The catalog includes gloves, aprons, gowns, coveralls, lab coats, shoe covers, hairnets, eyewear, and respirators. This page gathers those listings in one place. We deliver in Southern California and keep popular items in stock.",
    tagline: "Gloves, gowns, covers, and eyewear.",
    icon: "/icons/icon-ppe.png",
  },
  {
    handle: "janitorial-supplies",
    label: "Janitorial supplies",
    title: "Janitorial Supplies for Food Plants",
    description:
      "Janitorial supplies for food plants from Uncut Packaging in La Verne, CA. Gloves and lens cleaning are listed. Other items are quoted by the case.",
    intro:
      "Janitorial supplies for food plants and other businesses, from our warehouse in La Verne. In the catalog, blue vinyl powder-free gloves name sanitation and janitorial services, and lens cleaning is listed as towelettes and 8 oz and 16 oz stations. Paper towels, toilet tissue, and other cleaning items are quoted by the case. We deliver in Southern California and keep popular items in stock.",
    tagline: "For food plants and facilities.",
    icon: "/icons/icon-janitorial.png",
  },
  {
    handle: "paper-products",
    label: "Paper towels, toilet tissue, and toilet seat covers",
    title: "Paper Towels & Tissue, La Verne",
    description:
      "Paper towels, toilet tissue, and toilet seat covers for businesses. Quoted by the case from Uncut Packaging in La Verne, CA.",
    intro:
      "Paper towels, toilet tissue, and toilet seat covers for businesses, supplied from La Verne, California. We quote these by the case rather than listing each size here. Send the size and quantity you use. We deliver in Southern California and keep popular items in stock.",
    tagline: "Towels, tissue, and seat covers.",
    quoteOnly: true,
  },
  {
    handle: "ribbon",
    label: "Thermal Transfer Overprint Ribbons",
    title: "Thermal Transfer Overprint Ribbons",
    description:
      "Thermal transfer overprint ribbons from Uncut Packaging in La Verne, CA. Wax, wax-resin, and resin ribbons for coding and barcodes.",
    intro:
      "Thermal transfer overprint ribbons for date, lot, and barcode coding, from Uncut Packaging in La Verne. The catalog includes wax, wax-resin, and resin ribbons, including near-edge ribbons for flexible packaging. Use them with thermal transfer labels. We deliver in Southern California and keep popular items in stock.",
    tagline: "Wax, wax-resin, and resin.",
    icon: "/icons/icon-ribbon.png",
  },
];

export function getBuyerCategory(handle: string): BuyerCategory | undefined {
  return BUYER_CATEGORIES.find((category) => category.handle === handle);
}

export function categoryPath(handle: string): string {
  return `/collections/${handle}`;
}

/**
 * Old /products?category= filters. Each one redirects to its collection URL.
 * Keep this list aligned with COLLECTIONS in lib/shopify.ts.
 */
export const LEGACY_CATEGORY_HANDLES = [
  "aprons-gowns-coats",
  "foot-protection",
  "gloves",
  "head-eye",
  "tape",
  "ribbon",
  "labels",
] as const;
