export const TITLE_MAX = 65;
export const DESCRIPTION_MAX = 160;

export function clampText(value: string, max: number): string {
  const clean = value.replace(/\s+/g, " ").trim();

  if (clean.length <= max) return clean;

  const window = clean.slice(0, max + 1);
  const space = window.lastIndexOf(" ");
  const cut =
    space >= Math.floor(max * 0.6)
      ? window.slice(0, space)
      : clean.slice(0, max);

  return cut.replace(/[\s,;:|–—-]+$/, "");
}

/** Document title, with the site name when it still fits. */
export function formatDocumentTitle(
  title: string | undefined,
  siteName: string,
): string {
  const base = (title ?? "").replace(/\s+/g, " ").trim();

  if (!base) return clampText(siteName, TITLE_MAX);
  if (base.toLowerCase().includes(siteName.toLowerCase())) {
    return clampText(base, TITLE_MAX);
  }

  const combined = `${base} | ${siteName}`;

  if (combined.length <= TITLE_MAX) return combined;
  if (base.length <= TITLE_MAX) return base;

  return clampText(base, TITLE_MAX);
}

export function formatMetaDescription(
  description: string | undefined,
  fallback: string,
): string {
  return clampText(description || fallback, DESCRIPTION_MAX);
}

export function sentenceCount(value: string): number {
  const masked = value.replace(/\d\.\d/g, (match) => match.replace(".", ""));

  return masked
    .split(/[.!?]+/)
    .map((part) => part.trim())
    .filter(Boolean).length;
}

export interface OrganizationFacts {
  name: string;
  url: string;
  email: string;
  telephone: string;
  foundingDate: string;
  logo: string;
  description: string;
  areaServed: string;
  openingHours: {
    dayOfWeek: readonly string[];
    opens: string;
    closes: string;
  };
  address: {
    street: string;
    city: string;
    region: string;
    postalCode: string;
    country: string;
  };
}

export function organizationJsonLdFrom(facts: OrganizationFacts) {
  return {
    "@context": "https://schema.org",
    "@type": ["Organization", "LocalBusiness"],
    "@id": `${facts.url}/#organization`,
    name: facts.name,
    url: facts.url,
    email: facts.email,
    telephone: facts.telephone,
    foundingDate: facts.foundingDate,
    logo: facts.logo,
    image: facts.logo,
    description: facts.description,
    areaServed: facts.areaServed,
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: facts.openingHours.dayOfWeek,
      opens: facts.openingHours.opens,
      closes: facts.openingHours.closes,
    },
    address: {
      "@type": "PostalAddress",
      streetAddress: facts.address.street,
      addressLocality: facts.address.city,
      addressRegion: facts.address.region,
      postalCode: facts.address.postalCode,
      addressCountry: facts.address.country,
    },
  };
}

/** Price string for Product schema. Empty when the page would hide the price. */
export function shownOfferPrice(
  variants: { price: string; available?: boolean }[],
): string | null {
  const selected =
    variants.find((variant) => variant.available !== false) ?? variants[0];

  if (!selected) return null;

  const numeric = Number.parseFloat(selected.price);

  if (!Number.isFinite(numeric) || numeric <= 0) return null;

  return numeric.toFixed(2);
}
