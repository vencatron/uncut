import {
  classifyShopifyStatus,
  isValidProductHandle,
} from "./catalog-response";

import {
  ShopifyProduct,
  ProductCollection,
  SlimProduct,
  SlimProductCollection,
} from "@/types";

const STORE_URL = "https://uncut-packaging.myshopify.com";

/** Page ISR window. Catalog fetches use the same window so regenerations share one Shopify read. */
export const PRODUCT_PAGE_REVALIDATE_SECONDS = 3600;

const FETCH_TIMEOUT_MS = 8000;
const FETCH_ATTEMPTS = 3;
const TRANSIENT_STATUSES = new Set([408, 429, 500, 502, 503, 504]);

export class ShopifyTemporaryError extends Error {
  readonly status: number | null;

  constructor(message: string, status: number | null) {
    super(message);
    this.name = "ShopifyTemporaryError";
    this.status = status;
  }
}

/**
 * Creates a slim version of a product for listing pages.
 * Strips body_html, extra images, and variant details to reduce page data size.
 */
export function slimProduct(product: ShopifyProduct): SlimProduct {
  const firstImage = product.images[0];
  const availableVariants = product.variants.filter(
    (v) => v.available !== false,
  );
  const prices = availableVariants
    .map((v) => parseFloat(v.price))
    .filter((p) => p > 0);
  const minPrice = prices.length ? Math.min(...prices) : null;

  return {
    id: product.id,
    title: product.title,
    handle: product.handle,
    vendor: product.vendor,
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

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Fetch public Shopify Ajax JSON.
 * Returns null only for HTTP 404. Timeouts, 429s, and 5xx throw so callers
 * cannot mistake a blip for "this product does not exist".
 */
async function fetchShopifyJson<T>(
  url: string,
  mode: "catalog" | "live",
): Promise<T | null> {
  let lastError: ShopifyTemporaryError | null = null;

  for (let attempt = 0; attempt < FETCH_ATTEMPTS; attempt++) {
    if (attempt > 0) await delay(300 * 2 ** (attempt - 1));

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

    try {
      const res = await fetch(url, {
        ...(mode === "catalog"
          ? { next: { revalidate: PRODUCT_PAGE_REVALIDATE_SECONDS } }
          : { cache: "no-store" as const }),
        headers: { Accept: "application/json" },
        signal: controller.signal,
      });
      const outcome = classifyShopifyStatus(res.status);

      if (outcome === "missing") return null;
      if (outcome === "unavailable") {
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
        throw lastError;
      }

      return (await res.json()) as T;
    } catch (err) {
      if (err instanceof ShopifyTemporaryError) {
        if (
          attempt < FETCH_ATTEMPTS - 1 &&
          err.status !== null &&
          TRANSIENT_STATUSES.has(err.status)
        ) {
          continue;
        }
        throw err;
      }

      const aborted = err instanceof Error && err.name === "AbortError";

      lastError = new ShopifyTemporaryError(
        aborted
          ? `Shopify request timed out for ${url}`
          : err instanceof Error
            ? err.message
            : "Shopify fetch failed",
        null,
      );
      // A hung request already burned the timeout budget; don't stack more.
      if (aborted || attempt === FETCH_ATTEMPTS - 1) throw lastError;
    } finally {
      clearTimeout(timer);
    }
  }

  throw (
    lastError ??
    new ShopifyTemporaryError(`Shopify fetch failed for ${url}`, null)
  );
}

export async function getCollectionProducts(
  handle: string,
): Promise<ShopifyProduct[]> {
  const products: ShopifyProduct[] = [];

  for (let page = 1; page <= 20; page++) {
    const data = await fetchShopifyJson<{ products?: ShopifyProduct[] }>(
      `${STORE_URL}/collections/${handle}/products.json?limit=250&page=${page}`,
      "catalog",
    );

    // A missing collection is empty. Later pages 404ing just ends the list.
    if (data === null) return page === 1 ? [] : products;

    const batch = data.products ?? [];

    if (batch.length === 0) break;
    // If Shopify ignores ?page=, don't append the same list until the cap.
    if (products.some((product) => product.id === batch[0].id)) break;

    products.push(...batch);
    if (batch.length < 250) break;
  }

  return products;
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
      "Acrylic, hot melt, filament, electrical, masking, and specialty tapes.",
  },
  {
    handle: "ribbon",
    label: "TTR Ribbon",
    description:
      "Thermal transfer ribbons for barcode printing — wax, wax-resin, and full resin.",
  },
  {
    handle: "labels",
    label: "Labels",
    description:
      "Thermal, direct thermal, and pressure-sensitive labels in a range of sizes.",
  },
];

export async function getProductByHandle(
  handle: string,
): Promise<ShopifyProduct | null> {
  const data = await fetchShopifyJson<{ product: ShopifyProduct | null }>(
    `${STORE_URL}/products/${encodeURIComponent(handle)}.json`,
    "live",
  );

  if (data === null) return null;

  return data.product ?? null;
}

function findProductByHandle(
  categories: ProductCollection[],
  handle: string,
): ShopifyProduct | null {
  for (const cat of categories) {
    const product = cat.products.find((p) => p.handle === handle);

    if (product) return product;
  }

  return null;
}

/**
 * Product page data. Null means the handle is not a Shopify product.
 * Throws ShopifyTemporaryError when Shopify cannot be reached — callers must
 * not turn that into notFound, or a blip is cached as a permanent 404.
 */
export async function getProductPageData(handle: string): Promise<{
  product: ShopifyProduct;
  categories: ProductCollection[];
} | null> {
  const normalized = handle.trim().toLowerCase();

  if (!isValidProductHandle(normalized)) return null;

  const categories = await getAllCategorizedProducts();
  const fromCatalog = findProductByHandle(categories, normalized);

  if (fromCatalog) return { product: fromCatalog, categories };

  const direct = await getProductByHandle(normalized);

  if (!direct) return null;

  return { product: direct, categories };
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

let catalogInflight: Promise<ProductCollection[]> | null = null;
let catalogMemo: { at: number; data: ProductCollection[] } | null = null;

export async function getAllCategorizedProducts(): Promise<
  ProductCollection[]
> {
  const now = Date.now();

  if (
    catalogMemo &&
    now - catalogMemo.at < PRODUCT_PAGE_REVALIDATE_SECONDS * 1000
  ) {
    return catalogMemo.data;
  }

  if (!catalogInflight) {
    catalogInflight = Promise.all(
      COLLECTIONS.map(async (col) => ({
        handle: col.handle,
        label: col.label,
        products: await getCollectionProducts(col.handle),
      })),
    )
      .then((data) => {
        catalogMemo = { at: Date.now(), data };

        return data;
      })
      .finally(() => {
        catalogInflight = null;
      });
  }

  return catalogInflight;
}

export function getMinPrice(product: ShopifyProduct): string {
  const prices = product.variants
    .filter((v) => v.available !== false)
    .map((v) => parseFloat(v.price))
    .filter((p) => p > 0);

  if (!prices.length) return "";
  const min = Math.min(...prices);

  return `$${min % 1 === 0 ? min.toFixed(0) : min.toFixed(2)}`;
}

export function getAvailableVariantCount(product: ShopifyProduct): number {
  return product.variants.filter((v) => v.available !== false).length;
}
