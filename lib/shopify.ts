import {
  isLabelProduct,
  isValidProductHandle,
  normalizeImages,
  normalizeProduct,
  normalizeVariants,
  productMatchesCollection,
} from "./shopify-normalize";

import {
  ShopifyProduct,
  ProductCollection,
  SlimProduct,
  SlimProductCollection,
} from "@/types";

const STORE_URL = "https://uncut-packaging.myshopify.com";

/**
 * Creates a slim version of a product for listing pages.
 * Strips body_html, extra images, and variant details to reduce page data size.
 */
export function slimProduct(product: ShopifyProduct): SlimProduct {
  const images = normalizeImages(product?.images);
  const variants = normalizeVariants(product?.variants);
  const firstImage = images[0];
  const availableVariants = variants.filter((v) => v.available !== false);
  const prices = availableVariants
    .map((v) => parseFloat(v.price))
    .filter((p) => p > 0);
  const minPrice = prices.length ? Math.min(...prices) : null;

  return {
    id: product.id,
    title: product.title,
    handle: product.handle,
    vendor: product?.vendor ?? "",
    imageSrc: firstImage?.src ?? null,
    minPrice:
      minPrice !== null
        ? `$${minPrice % 1 === 0 ? minPrice.toFixed(0) : minPrice.toFixed(2)}`
        : null,
    variantCount: availableVariants.length,
  };
}

/**
 * Creates slim product collections for listing pages.
 */
export function slimCollection(
  collection: ProductCollection,
): SlimProductCollection {
  return {
    handle: collection.handle,
    label: collection.label,
    products: collection.products.map(slimProduct),
  };
}

const FETCH_TIMEOUT_MS = 4000;
const FETCH_ATTEMPTS = 2;
const TRANSIENT_STATUSES = new Set([408, 429, 500, 502, 503, 504]);

/** Set when a build-time Shopify read fails. Callers should revalidate soon. */
let catalogDegraded = false;

export function isCatalogDegraded(): boolean {
  return catalogDegraded;
}

/** Hourly when Shopify answered. A minute when the build had to skip a failed read. */
export function catalogRevalidateSeconds(): number {
  return catalogDegraded ? 60 : 3600;
}

function isProductionBuild(): boolean {
  return process.env.NEXT_PHASE === "phase-production-build";
}

export class ShopifyTemporaryError extends Error {
  readonly status: number | null;

  constructor(message: string, status: number | null) {
    super(message);
    this.name = "ShopifyTemporaryError";
    this.status = status;
  }
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Public Shopify Ajax JSON.
 * Null means HTTP 404, or a failed read during `next build`.
 * Timeouts, 429s, and 5xx throw on a live request so they are not cached as
 * a missing page. During the production build they return null instead:
 * throwing there fails the whole Vercel deployment.
 */
async function fetchShopifyJson<T>(url: string): Promise<T | null> {
  let lastError: ShopifyTemporaryError | null = null;

  for (let attempt = 0; attempt < FETCH_ATTEMPTS; attempt += 1) {
    if (attempt > 0) await delay(300);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

    try {
      const res = await fetch(url, {
        headers: {
          Accept: "application/json",
          "User-Agent": "UncutPackagingStorefront/1.0",
        },
        next: { revalidate: 3600 },
        signal: controller.signal,
      });

      if (res.status === 404) return null;
      if (res.status !== 200) {
        lastError = new ShopifyTemporaryError(
          `Shopify responded ${res.status} for ${url}`,
          res.status,
        );
        if (
          TRANSIENT_STATUSES.has(res.status) &&
          attempt < FETCH_ATTEMPTS - 1
        ) {
          continue;
        }
        if (isProductionBuild()) {
          catalogDegraded = true;

          return null;
        }
        throw lastError;
      }

      return (await res.json()) as T;
    } catch (error) {
      if (error instanceof ShopifyTemporaryError) {
        if (
          attempt < FETCH_ATTEMPTS - 1 &&
          error.status !== null &&
          TRANSIENT_STATUSES.has(error.status)
        ) {
          continue;
        }
        if (isProductionBuild()) {
          catalogDegraded = true;

          return null;
        }
        throw error;
      }

      const aborted = error instanceof Error && error.name === "AbortError";

      lastError = new ShopifyTemporaryError(
        aborted
          ? `Shopify request timed out for ${url}`
          : error instanceof Error
            ? error.message
            : "Shopify fetch failed",
        null,
      );
      if (attempt < FETCH_ATTEMPTS - 1 && !aborted) continue;
      if (isProductionBuild()) {
        catalogDegraded = true;

        return null;
      }
      throw lastError;
    } finally {
      clearTimeout(timer);
    }
  }

  if (isProductionBuild()) {
    catalogDegraded = true;

    return null;
  }

  throw (
    lastError ??
    new ShopifyTemporaryError(`Shopify fetch failed for ${url}`, null)
  );
}

function asProducts(raw: unknown): ShopifyProduct[] {
  if (!Array.isArray(raw)) return [];

  return raw
    .map((item) => normalizeProduct(item))
    .filter((item): item is ShopifyProduct => item !== null);
}

export { isLabelProduct };

let allProductsCache: { expires: number; data: ShopifyProduct[] } | null = null;

export async function getAllProducts(): Promise<ShopifyProduct[]> {
  if (allProductsCache && allProductsCache.expires > Date.now()) {
    return allProductsCache.data;
  }

  const products: ShopifyProduct[] = [];

  for (let page = 1; page <= 20; page += 1) {
    const data = await fetchShopifyJson<{ products?: unknown[] }>(
      `${STORE_URL}/products.json?limit=250&page=${page}`,
    );

    if (!data) break;

    const batch = asProducts(data.products);

    if (batch.length === 0) break;
    if (products.some((product) => product.id === batch[0]?.id)) break;

    products.push(...batch);
    if (batch.length < 250) break;
  }

  if (!catalogDegraded) {
    allProductsCache = { expires: Date.now() + 5 * 60 * 1000, data: products };
  }

  return products;
}

export interface RemoteCollection {
  handle: string;
  title: string;
  description: string;
}

export async function getRemoteCollections(): Promise<RemoteCollection[]> {
  const data = await fetchShopifyJson<{
    collections?: { handle: string; title: string; description?: string }[];
  }>(`${STORE_URL}/collections.json?limit=250`);

  return (data?.collections ?? [])
    .filter(
      (collection) => collection.handle && collection.handle !== "frontpage",
    )
    .map((collection) => ({
      handle: collection.handle,
      title: collection.title,
      description: collection.description ?? "",
    }));
}

async function fetchCollectionProductList(
  handle: string,
): Promise<ShopifyProduct[] | null> {
  const products: ShopifyProduct[] = [];

  for (let page = 1; page <= 20; page += 1) {
    const data = await fetchShopifyJson<{ products?: unknown[] }>(
      `${STORE_URL}/collections/${encodeURIComponent(handle)}/products.json?limit=250&page=${page}`,
    );

    // The collection itself does not exist.
    if (data === null) return page === 1 ? null : products;

    const batch = asProducts(data.products);

    if (batch.length === 0) break;
    if (products.some((product) => product.id === batch[0]?.id)) break;

    products.push(...batch);
    if (batch.length < 250) break;
  }

  return products;
}

export async function getCollectionProducts(
  handle: string,
): Promise<ShopifyProduct[]> {
  const fromCollection = await fetchCollectionProductList(handle);

  if (fromCollection && fromCollection.length > 0) return fromCollection;

  const products = await getAllProducts();

  return products.filter((product) =>
    productMatchesCollection(handle, product),
  );
}

export const COLLECTIONS: {
  handle: string;
  label: string;
  description: string;
}[] = [
  {
    handle: "aprons-gowns-coats",
    label: "Aprons & Coats",
    description:
      "Coveralls, isolation gowns, lab coats, vinyl and polyethylene aprons.",
  },
  {
    handle: "foot-protection",
    label: "Foot Protection",
    description:
      "Shoe covers, boot covers, and foot protection for any environment.",
  },
  {
    handle: "gloves",
    label: "Gloves",
    description: "Nitrile, latex, polyethylene, and chemical-resistant gloves.",
  },
  {
    handle: "head-eye",
    label: "Head & Eye",
    description: "Hard hats, eyewear, respirators, hairnets, hoods, and more.",
  },
  {
    handle: "tape",
    label: "Tape",
    description:
      "Carton tape, specialty tape, and cast machine stretch film. Machine and hand tape, and stretch and shrink film, each have their own page.",
  },
  {
    handle: "ribbon",
    label: "Thermal Transfer Overprint Ribbons",
    description:
      "Thermal transfer overprint ribbons for date, lot, and barcode coding. Wax, wax-resin, and resin.",
  },
  {
    handle: "labels",
    label: "Labels",
    description:
      "Thermal, direct thermal, and pressure-sensitive labels in a range of sizes.",
  },
];

async function findInCatalog(handle: string): Promise<ShopifyProduct | null> {
  const catalog = await getAllProducts();

  return catalog.find((product) => product.handle === handle) ?? null;
}

export async function getProductByHandle(
  handle: string,
): Promise<ShopifyProduct | null> {
  const normalizedHandle = handle.trim().toLowerCase();

  if (!isValidProductHandle(normalizedHandle)) return null;

  // "missing" only after Shopify answers that this handle is not a product.
  // A timeout or 429 must not become a cached 404, and must not 500 the page
  // when the catalog feed (the one the homepage uses) still has the product.
  let confirmedMissing = false;

  try {
    const data = await fetchShopifyJson<{ product?: unknown }>(
      `${STORE_URL}/products/${encodeURIComponent(normalizedHandle)}.json`,
    );

    if (!data) {
      confirmedMissing = true;
    } else {
      const product = normalizeProduct(data.product);

      if (product && product.handle === normalizedHandle) return product;
      confirmedMissing = true;
    }
  } catch (error) {
    if (!(error instanceof ShopifyTemporaryError)) throw error;
  }

  try {
    const fromCatalog = await findInCatalog(normalizedHandle);

    if (fromCatalog) return fromCatalog;
  } catch (error) {
    if (!(error instanceof ShopifyTemporaryError)) throw error;
    if (confirmedMissing) return null;
    throw error;
  }

  if (!confirmedMissing) {
    throw new ShopifyTemporaryError(
      `Shopify product lookup failed for ${normalizedHandle}`,
      null,
    );
  }

  return null;
}

export async function getCategoryForProduct(
  productId: number,
): Promise<{ handle: string; label: string } | null> {
  for (const col of COLLECTIONS) {
    const products = await getCollectionProducts(col.handle);

    if (products.some((p) => p.id === productId)) {
      return { handle: col.handle, label: col.label };
    }
  }

  return null;
}

let categorizedCache: { expires: number; data: ProductCollection[] } | null =
  null;

export async function getAllCategorizedProducts(): Promise<
  ProductCollection[]
> {
  if (categorizedCache && categorizedCache.expires > Date.now()) {
    return categorizedCache.data;
  }

  const results: ProductCollection[] = [];

  for (const col of COLLECTIONS) {
    let products: ShopifyProduct[] = [];

    try {
      products = await getCollectionProducts(col.handle);
    } catch (error) {
      if (!(error instanceof ShopifyTemporaryError)) throw error;
      catalogDegraded = true;
      products = [];
    }

    results.push({
      handle: col.handle,
      label: col.label,
      products,
    });
  }

  if (!catalogDegraded) {
    categorizedCache = { expires: Date.now() + 60_000, data: results };
  }

  return results;
}

export function getMinPrice(product: ShopifyProduct): string {
  const prices = normalizeVariants(product?.variants)
    .filter((v) => v.available !== false)
    .map((v) => parseFloat(v.price))
    .filter((p) => p > 0);

  if (!prices.length) return "";
  const min = Math.min(...prices);

  return `$${min % 1 === 0 ? min.toFixed(0) : min.toFixed(2)}`;
}

export function getAvailableVariantCount(product: ShopifyProduct): number {
  return normalizeVariants(product?.variants).filter(
    (v) => v.available !== false,
  ).length;
}
