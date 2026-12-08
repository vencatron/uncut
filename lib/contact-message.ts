const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Matches config/site.ts email. Override with CONTACT_TO_EMAIL. */
const DEFAULT_CONTACT_TO = "sales@uncutpackaging.com";

export interface ContactSubmission {
  name: string;
  email: string;
  company: string;
  message: string;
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
  const name = typeof record.name === "string" ? record.name.trim() : "";
  const email = typeof record.email === "string" ? record.email.trim() : "";
  const company =
    typeof record.company === "string" ? record.company.trim() : "";
  const message =
    typeof record.message === "string" ? record.message.trim() : "";

  if (!name || name.length > 200) {
    return { ok: false, error: "Enter your name." };
  }

  if (!email || email.length > 320 || !EMAIL_PATTERN.test(email)) {
    return { ok: false, error: "Enter a valid email." };
  }

  if (company.length > 200) {
    return { ok: false, error: "Company name is too long." };
  }

  if (!message || message.length > 5000) {
    return { ok: false, error: "Enter a message (5000 characters or fewer)." };
  }

  return { ok: true, value: { name, email, company, message } };
}

export function contactEmailText(fields: ContactSubmission): string {
  const lines = [`Name: ${fields.name}`, `Email: ${fields.email}`];

  if (fields.company) lines.push(`Company: ${fields.company}`);
  lines.push("", fields.message);

  return lines.join("\n");
}
