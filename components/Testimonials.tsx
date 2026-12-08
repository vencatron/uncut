import type { CustomerLogo, Testimonial } from "@/config/testimonials";

import Image from "next/image";

import { customerLogos, testimonials } from "@/config/testimonials";

function usableQuotes(): Testimonial[] {
  return testimonials.filter(
    (item) => item.quote.trim() !== "" && item.name.trim() !== "",
  );
}

function usableLogos(): CustomerLogo[] {
  return customerLogos.filter(
    (item) => item.alt.trim() !== "" && item.src.startsWith("/"),
  );
}

export function Testimonials({ mode = "full" }: { mode?: "full" | "logos" }) {
  const quotes = mode === "full" ? usableQuotes() : [];
  const logos = usableLogos();

  if (quotes.length === 0 && logos.length === 0) return null;

  return (
    <div
      className={
        mode === "logos"
          ? "mt-4 flex flex-col gap-4"
          : "mt-10 flex flex-col gap-8"
      }
    >
      {logos.length > 0 ? (
        <ul className="flex flex-wrap items-center gap-x-8 gap-y-4">
          {logos.map((logo) => (
            <li key={logo.src}>
              <Image
                alt={logo.alt}
                className="h-10 w-auto object-contain"
                height={40}
                src={logo.src}
                width={120}
              />
            </li>
          ))}
        </ul>
      ) : null}
      {quotes.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {quotes.map((item) => (
            <figure
              key={`${item.name}-${item.quote.slice(0, 24)}`}
              className="border border-divider p-5"
            >
              <blockquote className="text-sm leading-relaxed text-foreground">
                {item.quote}
              </blockquote>
              <figcaption className="mt-3 text-xs font-semibold uppercase tracking-wide text-default-400">
                {item.name}
                {item.company ? `, ${item.company}` : ""}
              </figcaption>
            </figure>
          ))}
        </div>
      ) : null}
    </div>
  );
}
