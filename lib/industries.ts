import type { IndustrySource } from "@/config/industries";
import type { ProductCollection, ShopifyProduct } from "@/types";

import { containsSupplierBrand } from "@/config/industries";
import { slimProduct } from "@/lib/shopify";

export interface IndustryProductCard {
  id: number;
  title: string;
  handle: string;
  imageSrc: string | null;
  minPrice: string | null;
  categoryHandle: string;
  categoryLabel: string;
}

function normalize(value: string): string {
  return value.trim().toLowerCase();
}

function matchesList(value: string, allowed: string[] | undefined): boolean {
  if (!allowed || allowed.length === 0) return true;

  const needle = normalize(value);

  return allowed.some((item) => normalize(item) === needle);
}

function matchesTags(
  tags: string[] | undefined,
  allowed: string[] | undefined,
): boolean {
  if (!allowed || allowed.length === 0) return true;

  const have = new Set((tags ?? []).map((tag) => normalize(tag)));

  return allowed.some((tag) => have.has(normalize(tag)));
}

const HOUSE_ICON: Record<string, string> = {
  tape: "/icons/icon-tape.png",
  labels: "/icons/icon-labels.png",
  ribbon: "/icons/icon-ribbon.png",
  gloves: "/icons/icon-ppe.png",
  "aprons-gowns-coats": "/icons/icon-ppe.png",
  "head-eye": "/icons/icon-ppe.png",
  "foot-protection": "/icons/icon-ppe.png",
};

// Catalog photos on these handles show supplier packaging artwork.
const HIDE_CATALOG_PHOTO = new Set([
  "lens-cleaning",
  "nitrile-gloves-blue-4-5-mil",
  "stretch-film-cast-machine",
  "tape-acrylic",
  "tape-filament",
  "vinyl-blue-general-purpose-powder-free-gloves",
]);

function publicImage(
  handle: string,
  categoryHandle: string,
  imageSrc: string | null,
): string | null {
  if (handle === "stretch-film-cast-machine") {
    return "/icons/icon-shrink-film.png";
  }

  if (!imageSrc || HIDE_CATALOG_PHOTO.has(handle)) {
    return HOUSE_ICON[categoryHandle] ?? null;
  }

  return imageSrc;
}

function isPublicProduct(product: ShopifyProduct): boolean {
  const blob = [
    product.title,
    product.vendor,
    product.product_type,
    ...(product.tags ?? []),
  ].join(" ");

  return !containsSupplierBrand(blob);
}

/**
 * A product matches a source when it sits in one of the collections and
 * every constraint that is set passes. Product types, tags, and handles
 * each match internally with OR.
 */
export function productMatchesSource(
  product: ShopifyProduct,
  source: IndustrySource,
): boolean {
  return (
    matchesList(product.product_type || "", source.productTypes) &&
    matchesTags(product.tags, source.tags) &&
    matchesList(product.handle, source.handles)
  );
}

export function selectIndustryProducts(
  collections: ProductCollection[],
  sources: IndustrySource[],
): IndustryProductCard[] {
  const byHandle = new Map(
    collections.map((collection) => [collection.handle, collection]),
  );
  const seen = new Set<number>();
  const cards: IndustryProductCard[] = [];

  for (const source of sources) {
    const handleOrder = (source.handles ?? []).map((handle) =>
      normalize(handle),
    );
    const pool: {
      product: ShopifyProduct;
      categoryHandle: string;
      categoryLabel: string;
      rank: number;
    }[] = [];
    const pooled = new Set<number>();

    for (const collectionHandle of source.collections) {
      const collection = byHandle.get(collectionHandle);

      if (!collection) continue;

      for (const product of collection.products) {
        if (pooled.has(product.id) || seen.has(product.id)) continue;
        if (!isPublicProduct(product)) continue;
        if (!productMatchesSource(product, source)) continue;

        const rank = handleOrder.indexOf(normalize(product.handle));

        pooled.add(product.id);
        pool.push({
          product,
          categoryHandle: collection.handle,
          categoryLabel: collection.label,
          rank: rank === -1 ? 1000 : rank,
        });
      }
    }

    pool.sort((left, right) => left.rank - right.rank);

    let taken = 0;

    for (const item of pool) {
      if (taken >= source.limit) break;
      seen.add(item.product.id);

      const slim = slimProduct(item.product);

      cards.push({
        id: slim.id,
        title: slim.title,
        handle: slim.handle,
        imageSrc: publicImage(slim.handle, item.categoryHandle, slim.imageSrc),
        minPrice: slim.minPrice,
        categoryHandle: item.categoryHandle,
        categoryLabel: item.categoryLabel,
      });
      taken += 1;
    }
  }

  return cards;
}
