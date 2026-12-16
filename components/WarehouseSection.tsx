import type { BrandPhoto } from "@/config/brand";

import Image from "next/image";

import { title } from "@/components/primitives";
import { siteConfig } from "@/config/site";

export function WarehouseSection({ images }: { images: BrandPhoto[] }) {
  const photos = images.filter((photo) => photo.src.startsWith("/"));

  return (
    <section className="border-t border-divider py-16 md:py-20">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-start">
        <div>
          <h2 className={title({ size: "md", fullWidth: true })}>
            <span className={title({ size: "md" })}>Our </span>
            <span className={title({ color: "steel", size: "md" })}>
              warehouse
            </span>
          </h2>
          <p className="mt-4 text-base leading-relaxed text-default-500">
            Established in {siteConfig.foundingYear}. We are based in La Verne,
            California, and deliver across Southern California. We supply shrink
            wrap, machine and hand tape, labels, PPE, janitorial supplies, and
            thermal transfer overprint ribbons to food and beverage
            manufacturers.
          </p>
          {photos.length > 0 ? (
            <p className="mt-3 text-xs text-default-400">
              The photos are general warehouse and delivery scenes, not pictures
              of an Uncut Packaging location.
            </p>
          ) : null}
        </div>
        {photos.length > 0 ? (
          <div className="flex flex-col gap-4">
            {photos.map((photo) => (
              <div
                key={photo.src}
                className="relative aspect-[16/9] overflow-hidden border border-divider bg-zinc-50"
              >
                <Image
                  fill
                  alt={photo.alt}
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 50vw"
                  src={photo.src}
                />
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}
