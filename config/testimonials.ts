export interface Testimonial {
  quote: string;
  /** Person's name, only when Uncut has permission to publish it. */
  name: string;
  company?: string;
}

export interface CustomerLogo {
  /** Public path, for example "/brand/logos/customer.webp". */
  src: string;
  /** Company name supplied with the file. Required so the image has a real alt. */
  alt: string;
}

/**
 * Real customer quotes. Leave this empty until Uncut supplies them.
 * The testimonials block renders nothing while both lists are empty.
 * Do not add placeholder names, quotes, or logos.
 */
export const testimonials: Testimonial[] = [];

/**
 * Real customer logos. Leave this empty until Uncut supplies logo files
 * and the company names that should be used as alt text.
 */
export const customerLogos: CustomerLogo[] = [];
