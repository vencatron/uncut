import type { BrandPhoto } from "@/config/brand";

import Image from "next/image";

import { Testimonials } from "@/components/Testimonials";
import { siteConfig } from "@/config/site";

const points = [
  {
    icon: "◉",
    title: "Food and beverage manufacturers",
    desc: "Shrink wrap, machine and hand tape, labels, PPE, janitorial supplies, and thermal transfer overprint ribbons for the lines that run them every day.",
  },
  {
    icon: "◆",
    title: "Bulk and PO-friendly ordering",
    desc: "Case quantities and purchase orders are part of how we sell. Tell us the quantity you run and we will price that order.",
  },
  {
    icon: "⬟",
    title: "Responsive quoting",
    desc: `Request a quote on any product, or email ${siteConfig.email}. A person reads every request.`,
  },
];

export function TrustStrip({
  variant = "full",
  photos = [],
}: {
  variant?: "full" | "compact";
  photos?: BrandPhoto[];
}) {
  const established = `Established ${siteConfig.foundingYear} · Based in ${siteConfig.address.city}, ${siteConfig.address.region}`;

  if (variant === "compact") {
    return (
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-primary">
          {established}
        </p>
        <p className="mt-2 text-sm text-default-500 leading-relaxed">
          Serving food and beverage manufacturers. Bulk and PO-friendly
          ordering. Responsive quoting.
        </p>
        <Testimonials mode="logos" />
      </div>
    );
  }

  return (
    <section className="border-t border-divider py-16 md:py-20">
      <h2 className="text-center text-sm font-bold uppercase tracking-widest text-primary">
        {established}
      </h2>
      <div className="mt-10 grid grid-cols-1 gap-10 md:grid-cols-3">
        {points.map((item) => (
          <div key={item.title} className="flex flex-col gap-3">
            <span className="text-2xl text-primary">{item.icon}</span>
            <h3 className="font-bold text-sm uppercase tracking-wide text-foreground">
              {item.title}
            </h3>
            <p className="text-sm text-default-500 leading-relaxed">
              {item.desc}
            </p>
          </div>
        ))}
      </div>
      {photos.length > 0 ? (
        <div className="mt-12">
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {photos.map((photo) => (
              <li
                key={photo.src}
                className="relative aspect-[4/3] overflow-hidden border border-divider bg-zinc-50"
              >
                <Image
                  fill
                  alt={photo.alt}
                  className="object-cover"
                  sizes="(max-width: 640px) 100vw, 33vw"
                  src={photo.src}
                />
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-default-400">
            General scenes of warehouse and delivery work.
          </p>
        </div>
      ) : null}
      <Testimonials mode="full" />
    </section>
  );
}
