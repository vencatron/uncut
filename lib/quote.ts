import { siteConfig } from "@/config/site";

export interface QuoteProduct {
  title: string;
  handle: string;
  variant?: string;
  sku?: string;
  quantity?: number;
}

export interface QuoteFields {
  name: string;
  company: string;
  email: string;
  phone: string;
  quantity: string;
  message: string;
  productTitle: string;
  productHandle: string;
  variant: string;
  sku: string;
}

function clean(value: string): string {
  return value.replace(/\r\n/g, "\n").trim();
}

/**
 * Builds a mailto link to the sales desk. The site has no server-side mail
 * transport, so quote and contact forms open the visitor's email app.
 */
export function buildQuoteMailto(fields: QuoteFields): string {
  const name = clean(fields.name);
  const company = clean(fields.company);
  const email = clean(fields.email);
  const phone = clean(fields.phone);
  const quantity = clean(fields.quantity);
  const message = clean(fields.message);
  const productTitle = clean(fields.productTitle);
  const productHandle = clean(fields.productHandle);
  const variant = clean(fields.variant);
  const sku = clean(fields.sku);

  const subject = productTitle
    ? `Quote request: ${productTitle}`
    : `Quote request from ${name || "the website"}`;

  const details = [
    `Name: ${name}`,
    `Email: ${email}`,
    company ? `Company: ${company}` : "",
    phone ? `Phone: ${phone}` : "",
    productTitle ? `Product: ${productTitle}` : "",
    productHandle ? `Handle: ${productHandle}` : "",
    variant ? `Variant: ${variant}` : "",
    sku ? `SKU: ${sku}` : "",
    quantity ? `Quantity: ${quantity}` : "",
  ].filter((line) => line !== "");

  const body = [...details, "", message].join("\n");

  return `mailto:${siteConfig.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
