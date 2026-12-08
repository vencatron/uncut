import { siteConfig } from "@/config/site";
import { getSalesPhone } from "@/lib/sales-phone";
import { normalizeImages, normalizeVariants } from "@/lib/shopify-normalize";
import { ShopifyProduct } from "@/types";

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

  return {
    "@context": "https://schema.org",
    "@type": ["Organization", "LocalBusiness"],
    name: siteConfig.name,
    url: siteConfig.url,
    email: siteConfig.email,
    telephone: phone.telephone,
    foundingDate: siteConfig.foundingYear,
    image: absoluteUrl(siteConfig.ogImage),
    description: siteConfig.description,
    address: {
      "@type": "PostalAddress",
      streetAddress: siteConfig.address.street,
      addressLocality: siteConfig.address.city,
      addressRegion: siteConfig.address.region,
      postalCode: siteConfig.address.postalCode,
      addressCountry: siteConfig.address.country,
    },
  };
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
  const prices = variants
    .filter((variant) => variant.available !== false)
    .map((variant) => Number.parseFloat(variant.price))
    .filter((price) => Number.isFinite(price) && price > 0);
  const minPrice = prices.length ? Math.min(...prices) : null;
  const inStock = variants.some((variant) => variant.available !== false);
  const sku = variants.find((variant) => variant.sku)?.sku;

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description,
    image: images.length ? images : [absoluteUrl(siteConfig.ogImage)],
    sku: sku || undefined,
    brand: {
      "@type": "Brand",
      name: siteConfig.name,
    },
    offers: {
      "@type": "Offer",
      url: absoluteUrl(path),
      priceCurrency: "USD",
      ...(minPrice !== null ? { price: minPrice.toFixed(2) } : {}),
      availability: inStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
    },
  };
}
