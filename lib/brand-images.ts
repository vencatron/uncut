import fs from "fs";
import path from "path";

import {
  BrandImages,
  BrandPhoto,
  BrandSlot,
  brandCatalog,
} from "@/config/brand";

function resolveSlot(slot: BrandSlot): BrandPhoto | null {
  const absolute = path.join(process.cwd(), "public", "brand", slot.file);

  try {
    if (!fs.existsSync(absolute)) return null;
  } catch {
    return null;
  }

  return { src: `/brand/${slot.file}`, alt: slot.alt };
}

export function getBrandImages(): BrandImages {
  return {
    homeHero: resolveSlot(brandCatalog.homeHero),
    aboutHero: resolveSlot(brandCatalog.aboutHero),
    trust: brandCatalog.trust
      .map((slot) => resolveSlot(slot))
      .filter((photo): photo is BrandPhoto => photo !== null),
    warehouse: brandCatalog.warehouse
      .map((slot) => resolveSlot(slot))
      .filter((photo): photo is BrandPhoto => photo !== null),
  };
}
