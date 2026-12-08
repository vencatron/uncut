const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Matches config/site.ts email. Override with CONTACT_TO_EMAIL. */
const DEFAULT_CONTACT_TO = "sales@uncutpackaging.com";

export interface ContactSubmission {
  name: string;
  email: string;
  company: string;
  phone: string;
  quantity: string;
  message: string;
  productTitle: string;
  productHandle: string;
  variant: string;
  sku: string;
}

export function contactToAddress(env: NodeJS.ProcessEnv = process.env): string {
  return env.CONTACT_TO_EMAIL?.trim() || DEFAULT_CONTACT_TO;
}

export function contactFromAddress(
  env: NodeJS.ProcessEnv = process.env,
): string | null {
  return env.CONTACT_FROM_EMAIL?.trim() || null;
}

/** Name of the first missing Vercel env var, or null when mail can be sent. */
export function missingContactEnv(
  env: NodeJS.ProcessEnv = process.env,
): string | null {
  if (!env.RESEND_API_KEY?.trim()) return "RESEND_API_KEY";
  if (!contactFromAddress(env)) return "CONTACT_FROM_EMAIL";

  return null;
}

export function parseContactSubmission(
  input: unknown,
): { ok: true; value: ContactSubmission } | { ok: false; error: string } {
  if (!input || typeof input !== "object") {
    return { ok: false, error: "Invalid request." };
  }

  const record = input as Record<string, unknown>;
  const text = (key: string, max: number) => {
    const value = record[key];

    return typeof value === "string" ? value.trim().slice(0, max) : "";
  };
  const name = text("name", 200);
  const email = text("email", 320);
  const company = text("company", 200);
  const phone = text("phone", 40);
  const quantity = text("quantity", 20);
  const message = text("message", 5000);
  const productTitle = text("productTitle", 300);
  const productHandle = text("productHandle", 255);
  const variant = text("variant", 200);
  const sku = text("sku", 100);

  if (!name) {
    return { ok: false, error: "Enter your name." };
  }

  if (!email || !EMAIL_PATTERN.test(email)) {
    return { ok: false, error: "Enter a valid email." };
  }

  if (!message) {
    return { ok: false, error: "Enter a message (5000 characters or fewer)." };
  }

  return {
    ok: true,
    value: {
      name,
      email,
      company,
      phone,
      quantity,
      message,
      productTitle,
      productHandle,
      variant,
      sku,
    },
  };
}

export function contactEmailText(fields: ContactSubmission): string {
  const lines = [`Name: ${fields.name}`, `Email: ${fields.email}`];

  if (fields.company) lines.push(`Company: ${fields.company}`);
  if (fields.phone) lines.push(`Phone: ${fields.phone}`);
  if (fields.productTitle) lines.push(`Product: ${fields.productTitle}`);
  if (fields.productHandle) lines.push(`Handle: ${fields.productHandle}`);
  if (fields.variant) lines.push(`Variant: ${fields.variant}`);
  if (fields.sku) lines.push(`SKU: ${fields.sku}`);
  if (fields.quantity) lines.push(`Quantity: ${fields.quantity}`);
  lines.push("", fields.message);

  return lines.join("\n");
}
