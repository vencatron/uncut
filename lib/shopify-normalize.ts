import type {
  ShopifyImage,
  ShopifyOption,
  ShopifyProduct,
  ShopifyVariant,
} from "@/types";

export type ShopifyHttpClass = "ok" | "missing" | "unavailable";

/**
 * Only HTTP 404 means the record is gone. Rate limits and server errors must
 * not be stored as an empty collection or a missing product page.
 */
export function classifyShopifyStatus(status: number): ShopifyHttpClass {
  if (status === 200) return "ok";
  if (status === 404) return "missing";

  return "unavailable";
}

export function isValidProductHandle(handle: string): boolean {
  return /^[a-z0-9][a-z0-9-]{0,254}$/.test(handle);
}

function splitTagString(value: string): string[] {
  return value
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
}

/**
 * Collection and product index feeds return tags as an array. The
 * single-product JSON feed returns a comma-separated string.
 */
export function normalizeTags(tags: unknown): string[] {
  if (Array.isArray(tags)) {
    return tags.flatMap((tag) =>
      typeof tag === "string" ? splitTagString(tag) : [],
    );
  }

  if (typeof tags === "string") return splitTagString(tags);

  return [];
}

export function normalizeImages(images: unknown): ShopifyImage[] {
  if (!Array.isArray(images)) return [];

  return images.filter(
    (image): image is ShopifyImage =>
      !!image &&
      typeof image === "object" &&
      typeof (image as ShopifyImage).src === "string" &&
      (image as ShopifyImage).src.length > 0,
  );
}

export function normalizeOptions(options: unknown): ShopifyOption[] {
  if (!Array.isArray(options)) return [];

  return options
    .filter((option) => option && typeof option === "object")
    .map((option) => {
      const record = option as Partial<ShopifyOption>;
      const values = Array.isArray(record.values)
        ? record.values.filter(
            (value): value is string => typeof value === "string",
          )
        : [];

      return {
        name: typeof record.name === "string" ? record.name : "",
        position: typeof record.position === "number" ? record.position : 0,
        values,
      };
    });
}

export function normalizeVariants(variants: unknown): ShopifyVariant[] {
  if (!Array.isArray(variants)) return [];

  return variants
    .filter(
      (variant): variant is ShopifyVariant =>
        !!variant &&
        typeof variant === "object" &&
        typeof (variant as ShopifyVariant).id === "number",
    )
    .map((variant) => ({
      id: variant.id,
      title: typeof variant.title === "string" ? variant.title : "",
      price:
        typeof variant.price === "string"
          ? variant.price
          : String(variant.price ?? ""),
      sku: typeof variant.sku === "string" ? variant.sku : "",
      available: variant.available !== false,
      option1: variant.option1 ?? null,
      option2: variant.option2 ?? null,
      option3: variant.option3 ?? null,
    }));
}

export function normalizeProduct(raw: unknown): ShopifyProduct | null {
  if (!raw || typeof raw !== "object") return null;

  const record = raw as Partial<ShopifyProduct> & { tags?: unknown };

  if (typeof record.handle !== "string" || typeof record.id !== "number") {
    return null;
  }

  return {
    id: record.id,
    title: typeof record.title === "string" ? record.title : "",
    handle: record.handle,
    product_type:
      typeof record.product_type === "string" ? record.product_type : "",
    vendor: typeof record.vendor === "string" ? record.vendor : "",
    tags: normalizeTags(record.tags),
    body_html: typeof record.body_html === "string" ? record.body_html : "",
    images: normalizeImages(record.images),
    variants: normalizeVariants(record.variants),
    options: normalizeOptions(record.options),
  };
}

export function isLabelProduct(product: ShopifyProduct): boolean {
  const type = (product.product_type || "").trim().toLowerCase();

  if (type === "labels") return true;

  return normalizeTags(product.tags).some(
    (tag) => tag.toLowerCase() === "labels",
  );
}

/**
 * Used only when a collection's product feed is genuinely empty.
 * Collection membership from Shopify wins when that feed has products.
 */
function isGloveType(type: string): boolean {
  return type.includes("glove") || type === "vinyl";
}

function isBodyProtectionType(type: string): boolean {
  return /apron|gown|coat|coverall/.test(type);
}

function isHeadEyeType(type: string): boolean {
  return /ear|hat|eye|respirator|hair|bouffant|hood|beard|lens/.test(type);
}

const CARTON_TAPE_EXCLUDED = /electrical|masking|stationery/;

export function productMatchesCollection(
  handle: string,
  product: ShopifyProduct,
): boolean {
  const type = (product.product_type || "").trim().toLowerCase();
  const blob = `${type} ${product.title} ${product.handle}`.toLowerCase();

  switch (handle) {
    case "labels":
      return isLabelProduct(product);
    case "ribbon":
      return (
        type.includes("ribbon") || product.handle === "near-edge-wax-resin"
      );
    case "stretch-shrink-film":
      return /stretch|shrink/.test(blob);
    case "machine-hand-tape":
      return type === "tape" && !CARTON_TAPE_EXCLUDED.test(blob);
    case "ppe":
      return (
        isGloveType(type) ||
        type.includes("shoe") ||
        isBodyProtectionType(type) ||
        isHeadEyeType(type)
      );
    case "janitorial-supplies":
      return (
        product.handle === "vinyl-blue-general-purpose-powder-free-gloves" ||
        product.handle === "lens-cleaning"
      );
    case "paper-products":
      return false;
    case "tape":
      return type === "tape" || type.includes("stretch");
    case "gloves":
      return isGloveType(type);
    case "foot-protection":
      return type.includes("shoe");
    case "aprons-gowns-coats":
      return isBodyProtectionType(type);
    case "head-eye":
      return isHeadEyeType(type);
    default:
      return false;
  }
}
