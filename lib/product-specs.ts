import { stripHtml } from "@/lib/seo";
import { ShopifyProduct } from "@/types";

export interface ProductSpec {
  id: string;
  label: string;
  detail: string;
}

interface SpecRule {
  id: string;
  label: string;
  detail: string;
  pattern: RegExp;
}

/**
 * Allowlisted phrases only. A badge appears when that phrase is in this
 * product's title, tags, description, or metafield values. Raw tags are never
 * printed, so supplier codes and brand names in the catalog cannot leak out.
 */
const RULES: SpecRule[] = [
  {
    id: "food-safe",
    label: "Food-safe",
    detail: "Described as food-safe in this listing.",
    pattern: /\bfood[\s-]?safe\b/i,
  },
  {
    id: "food-grade",
    label: "Food grade",
    detail: "Described as food grade in this listing.",
    // "food grade corn starch" describes a donning powder, not the product.
    pattern: /\bfood[\s-]?grade\b(?!\s+corn\b)/i,
  },
  {
    id: "food-contact",
    label: "Food contact",
    detail: "This listing mentions food contact.",
    pattern: /\bfood[\s-]?contact\b/i,
  },
  {
    id: "fda",
    label: "FDA",
    detail: "This listing references FDA.",
    pattern: /\bFDA\b/i,
  },
  {
    id: "usda",
    label: "USDA",
    detail: "This listing describes it as USDA compliant.",
    pattern: /\bUSDA[\s-]?compliant\b/i,
  },
  {
    id: "nitrile",
    label: "Nitrile",
    detail: "Nitrile is named in this listing.",
    pattern: /\bnitrile\b/i,
  },
  {
    id: "latex-free",
    label: "Latex-free",
    detail: "This listing states that it is latex-free.",
    pattern: /\blatex[\s-]?free\b/i,
  },
  {
    id: "metal-detectable",
    label: "Metal-detectable",
    detail: "This listing states that it is metal-detectable.",
    pattern: /\bmetal[\s-]?detectable\b/i,
  },
];

function tagList(
  tags: ShopifyProduct["tags"] | string | null | undefined,
): string[] {
  if (Array.isArray(tags)) {
    return tags.filter((tag): tag is string => typeof tag === "string");
  }

  if (typeof tags === "string") {
    return tags
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);
  }

  return [];
}

function metafieldText(
  metafields: ShopifyProduct["metafields"] | null | undefined,
): string {
  if (!Array.isArray(metafields)) return "";

  return metafields
    .map((field) => {
      const value = field?.value;

      if (typeof value === "string") return value;
      if (typeof value === "number" || typeof value === "boolean") {
        return String(value);
      }

      return "";
    })
    .filter(Boolean)
    .join("\n");
}

/**
 * Powder-free is withheld when the product title calls it powdered. Several
 * listings paste a powder-free feature line onto a powdered glove, and showing
 * that badge would state a claim the title contradicts.
 */
function isPowderFree(title: string, tags: string[], body: string): boolean {
  const powderFree = /\bpowder[\s-]?free\b/i;
  const powdered = /\bpowdered\b/i;
  const titleIsPowdered = powdered.test(title) && !powderFree.test(title);

  if (titleIsPowdered) return false;
  if (powderFree.test(title) || tags.some((tag) => powderFree.test(tag))) {
    return true;
  }

  return powderFree.test(body) && !powdered.test(body);
}

export function extractProductSpecs(
  product: Pick<ShopifyProduct, "title" | "tags" | "body_html" | "metafields">,
): ProductSpec[] {
  const title = product.title ?? "";
  const tags = tagList(product.tags);
  const body = stripHtml(product.body_html ?? "");
  const extra = metafieldText(product.metafields);
  const haystack = [title, tags.join("\n"), body, extra].join("\n");

  const specs = RULES.filter((rule) => rule.pattern.test(haystack)).map(
    (rule) => ({
      id: rule.id,
      label: rule.label,
      detail: rule.detail,
    }),
  );

  if (isPowderFree(title, tags, `${body}\n${extra}`)) {
    specs.push({
      id: "powder-free",
      label: "Powder-free",
      detail: "This listing states that it is powder-free.",
    });
  }

  const order = [
    "food-safe",
    "food-grade",
    "food-contact",
    "fda",
    "usda",
    "nitrile",
    "latex-free",
    "powder-free",
    "metal-detectable",
  ];

  return specs.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
}
