/**
 * How to treat an HTTP status from Shopify's public product JSON.
 * Only 404 means the record is gone. Rate limits, auth challenges, and
 * server errors must not be cached as a missing page.
 */
export type ShopifyHttpClass = "ok" | "missing" | "unavailable";

export function classifyShopifyStatus(status: number): ShopifyHttpClass {
  if (status === 200) return "ok";
  if (status === 404) return "missing";

  return "unavailable";
}

/**
 * Shopify handles are lowercase letters, numbers, and hyphens.
 * Reject anything else before it can trigger a catalog fetch.
 */
export function isValidProductHandle(handle: string): boolean {
  return /^[a-z0-9][a-z0-9-]{0,254}$/.test(handle);
}
