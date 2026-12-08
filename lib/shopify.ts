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

async function safeFetch<T>(url: string, fallback: T): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);

  try {
    const res = await fetch(url, {
      next: { revalidate: 3600 },
      signal: controller.signal,
    });

    if (!res.ok) return fallback;

    return (await res.json()) as T;
  } catch {
    return fallback;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Label products are identified by Shopify product type or an exact "Labels"
 * tag. A "Care Label" tag on ribbon is not a labels catalog item.
 */
export function isLabelProduct(product: ShopifyProduct): boolean {
  const type = (product.product_type || "").trim().toLowerCase();

  if (type === "labels") return true;

  return (product.tags || []).some(
    (tag) => tag.trim().toLowerCase() === "labels",
  );
}

export async function getAllProducts(): Promise<ShopifyProduct[]> {
  const products: ShopifyProduct[] = [];

  for (let page = 1; page <= 20; page += 1) {
    const data = await safeFetch<{ products: ShopifyProduct[] }>(
      `${STORE_URL}/products.json?limit=250&page=${page}`,
      { products: [] },
    );

    products.push(...data.products);
    if (data.products.length < 250) break;
  }

  return products;
}

export interface RemoteCollection {
  handle: string;
  title: string;
  description: string;
}

export async function getRemoteCollections(): Promise<RemoteCollection[]> {
  const data = await safeFetch<{
    collections: { handle: string; title: string; description?: string }[];
  }>(`${STORE_URL}/collections.json?limit=250`, { collections: [] });

  return data.collections
    .filter(
      (collection) => collection.handle && collection.handle !== "frontpage",
    )
    .map((collection) => ({
      handle: collection.handle,
      title: collection.title,
      description: collection.description ?? "",
    }));
}

export async function getCollectionProducts(
  handle: string,
): Promise<ShopifyProduct[]> {
  const data = await safeFetch<{ products: ShopifyProduct[] }>(
    `${STORE_URL}/collections/${handle}/products.json?limit=250`,
    { products: [] },
  );

  if (handle === "labels" && data.products.length === 0) {
    const products = await getAllProducts();

    return products.filter(isLabelProduct);
  }

  return data.products;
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
      "Thermal transfer overprint ribbons for barcode printing — wax, wax-resin, and full resin.",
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
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);

  try {
    const res = await fetch(
      `${STORE_URL}/products/${encodeURIComponent(handle)}.json`,
      {
        redirect: "manual",
        next: { revalidate: 3600 },
        signal: controller.signal,
      },
    );

    // Renamed handles 404 on the JSON endpoint. Callers resolve the HTML redirect.
    if (res.status >= 300 && res.status < 400) return null;
    if (!res.ok) return null;

    const data = (await res.json()) as { product: ShopifyProduct | null };

    if (!data.product || data.product.handle !== handle) return null;

    return data.product;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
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

  const results = await Promise.all(
    COLLECTIONS.map(async (col) => ({
      handle: col.handle,
      label: col.label,
      products: await getCollectionProducts(col.handle),
    })),
  );

  categorizedCache = { expires: Date.now() + 60_000, data: results };

  return results;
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
