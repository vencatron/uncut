/**
 * Photos in /public/brand. Slots fall back to the current page visual when a
 * file is missing. Shipped files are general stock scenes; see CREDITS.md.
 * Replace a file (same name) and redeploy to use an Uncut photo instead.
 */
export interface BrandPhoto {
  src: string;
  alt: string;
}

export interface BrandSlot {
  file: string;
  alt: string;
}

export const brandCatalog = {
  homeHero: {
    file: "home-hero.webp",
    alt: "Warehouse aisle with cartons and pallets on metal racks",
  },
  aboutHero: {
    file: "team.webp",
    alt: "Warehouse team beside a pallet of cartons",
  },
  trust: [
    {
      file: "team.webp",
      alt: "Warehouse team beside a pallet of cartons",
    },
    {
      file: "pallets.webp",
      alt: "Workers moving a pallet down a warehouse aisle",
    },
    {
      file: "delivery.webp",
      alt: "Two people loading cartons into a delivery van",
    },
  ],
  warehouse: [
    {
      file: "warehouse.webp",
      alt: "Pallet racks of boxed goods inside a warehouse",
    },
    {
      file: "home-hero.webp",
      alt: "Warehouse aisle with cartons and pallets on metal racks",
    },
    {
      file: "pallets.webp",
      alt: "Workers moving a pallet down a warehouse aisle",
    },
    {
      file: "team.webp",
      alt: "Warehouse team beside a pallet of cartons",
    },
    {
      file: "delivery.webp",
      alt: "Two people loading cartons into a delivery van",
    },
  ],
} as const satisfies {
  homeHero: BrandSlot;
  aboutHero: BrandSlot;
  trust: readonly BrandSlot[];
  warehouse: readonly BrandSlot[];
};

export interface BrandImages {
  homeHero: BrandPhoto | null;
  aboutHero: BrandPhoto | null;
  trust: BrandPhoto[];
  warehouse: BrandPhoto[];
}
