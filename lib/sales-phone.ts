import { siteConfig } from "@/config/site";

export interface SalesPhone {
  /** Text shown on screen, for example "(909) 407-2028". */
  display: string;
  /** href for a tel: link. */
  href: string;
  /** Value for LocalBusiness JSON-LD telephone. */
  telephone: string;
}

function fromOverride(value: string): SalesPhone | null {
  const trimmed = value.trim();
  const digits = trimmed.replace(/\D/g, "");

  if (digits.length < 7 || digits.length > 15) return null;

  const compact = trimmed.replace(/[^\d+]/g, "");
  let telephone: string;

  if (compact.startsWith("+")) {
    telephone = compact;
  } else if (digits.length === 10) {
    telephone = `+1${digits}`;
  } else if (digits.length === 11 && digits.startsWith("1")) {
    telephone = `+${digits}`;
  } else {
    telephone = `+${digits}`;
  }

  return {
    display: trimmed,
    href: `tel:${telephone}`,
    telephone,
  };
}

/**
 * Sales number shown in the header, footer, contact page, sticky bar, and
 * LocalBusiness JSON-LD. config/site.ts is the default. NEXT_PUBLIC_SALES_PHONE
 * overrides it when set to a usable number.
 */
export function getSalesPhone(): SalesPhone {
  const override = process.env.NEXT_PUBLIC_SALES_PHONE;

  if (override) {
    const parsed = fromOverride(override);

    if (parsed) return parsed;
  }

  return {
    display: siteConfig.salesPhone,
    href: siteConfig.salesPhoneTel,
    telephone: siteConfig.salesPhoneTel.replace(/^tel:/, ""),
  };
}
