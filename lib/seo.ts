import {
  formatDocumentTitle as formatTitle,
  formatMetaDescription as formatDescription,
  organizationJsonLdFrom,
  shownOfferPrice,
} from "./seo-text";

import { siteConfig } from "@/config/site";
import { getSalesPhone } from "@/lib/sales-phone";
import { normalizeImages, normalizeVariants } from "@/lib/shopify-normalize";
import { ShopifyProduct } from "@/types";

export {
  DESCRIPTION_MAX,
  TITLE_MAX,
  clampText,
  sentenceCount,
} from "./seo-text";

export function formatDocumentTitle(title: string | undefined): string {
  return formatTitle(title, siteConfig.name);
}

export function formatMetaDescription(description: string | undefined): string {
  return formatDescription(description, siteConfig.description);
}

export function absoluteUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  const normalized = path.startsWith("/") ? path : `/${path}`;

  return `${siteConfig.url}${normalized}`;
}

export function stripHtml(value: string): string {
  return value
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

export function organizationJsonLd() {
  const phone = getSalesPhone();

  return organizationJsonLdFrom({
    name: siteConfig.name,
    url: siteConfig.url,
    email: siteConfig.email,
    telephone: phone.telephone,
    foundingDate: siteConfig.foundingYear,
    logo: absoluteUrl(siteConfig.ogImage),
    description: `${siteConfig.description} ${siteConfig.serviceNote}`,
    areaServed: "Southern California",
    address: {
      city: siteConfig.address.city,
      region: siteConfig.address.region,
      postalCode: siteConfig.address.postalCode,
      country: siteConfig.address.country,
    },
  });
}

export function faqPageJsonLd(faqs: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function productJsonLd(
  product: ShopifyProduct,
  description: string,
  path: string,
) {
  const images = normalizeImages(product?.images).map((image) => image.src);
  const variants = normalizeVariants(product?.variants);
  const selected =
    variants.find((variant) => variant.available !== false) ?? variants[0];
  const price = shownOfferPrice(variants);
  const inStock = variants.some((variant) => variant.available !== false);
  const sku = selected?.sku?.trim() || undefined;
  const pageUrl = absoluteUrl(path);

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description,
    url: pageUrl,
    image: images.length ? images : [absoluteUrl(siteConfig.ogImage)],
    sku: sku || undefined,
    brand: {
      "@type": "Brand",
      name: siteConfig.name,
    },
    offers: {
      "@type": "Offer",
      url: pageUrl,
      priceCurrency: "USD",
      ...(price ? { price } : {}),
      availability: inStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      seller: {
        "@type": "Organization",
        name: siteConfig.name,
        url: siteConfig.url,
      },
    },
  };
}
