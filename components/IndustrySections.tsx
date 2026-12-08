import type { IndustryFaq } from "@/config/industries";
import type { IndustryProductCard } from "@/lib/industries";

import Image from "next/image";
import NextLink from "next/link";
import { Button } from "@heroui/button";
import { Link } from "@heroui/link";

import { title, subtitle } from "@/components/primitives";
import { COMPANY_OFFERING } from "@/config/industries";
import { siteConfig } from "@/config/site";

export function IndustryFaqList({ faqs }: { faqs: IndustryFaq[] }) {
  return (
    <section className="border-t border-divider py-16 md:py-20">
      <h2 className={title({ size: "md", fullWidth: true })}>
        <span className={title({ size: "md" })}>Common </span>
        <span className={title({ color: "steel", size: "md" })}>
          questions.
        </span>
      </h2>
      <div className="mt-8">
        {faqs.map((faq) => (
          <div key={faq.question} className="border-t border-divider py-6">
            <h3 className="font-bold text-sm uppercase tracking-wide text-foreground">
              {faq.question}
            </h3>
            <p className="mt-3 max-w-3xl text-sm text-default-500 leading-relaxed">
              {faq.answer}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function IndustryQuote() {
  return (
    <section className="border-t border-divider py-16 md:py-24">
      <div className="mx-auto flex max-w-2xl flex-col items-center gap-6 text-center">
        <h2 className={title({ size: "md" })}>
          <span className={title({ size: "md" })}>Request a </span>
          <span className={title({ color: "steel", size: "md" })}>quote.</span>
        </h2>
        <p className={subtitle({ class: "mx-auto text-center" })}>
          {COMPANY_OFFERING}
        </p>
        <Button
          as={Link}
          className="w-full sm:w-auto px-12 font-semibold uppercase tracking-widest"
          color="primary"
          href={siteConfig.links.contact}
          radius="none"
          size="lg"
        >
          Request a Quote
        </Button>
        <Link
          className="text-sm font-semibold text-primary"
          href={siteConfig.links.email}
        >
          {siteConfig.email}
        </Link>
      </div>
    </section>
  );
}

export function IndustryProductGrid({
  products,
}: {
  products: IndustryProductCard[];
}) {
  if (products.length === 0) {
    return (
      <div className="py-16 text-center">
        <p className="text-default-400 text-sm uppercase tracking-wider">
          The catalog did not return products for this page.
        </p>
        <Button
          as={Link}
          className="mt-6 font-semibold uppercase tracking-wider"
          color="primary"
          href={siteConfig.links.contact}
          radius="none"
        >
          Request a Quote
        </Button>
      </div>
    );
  }

  const collections: { handle: string; label: string }[] = [];
  const seenCollections = new Set<string>();

  for (const product of products) {
    if (seenCollections.has(product.categoryHandle)) continue;
    seenCollections.add(product.categoryHandle);
    collections.push({
      handle: product.categoryHandle,
      label: product.categoryLabel,
    });
  }

  return (
    <>
      <div className="mb-8 flex flex-wrap gap-2">
        {collections.map((collection) => (
          <Button
            key={collection.handle}
            as={Link}
            className="text-xs font-bold uppercase tracking-wider"
            href={`/collections/${collection.handle}`}
            radius="none"
            size="sm"
            variant="bordered"
          >
            {collection.label}
          </Button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {products.map((product) => (
          <NextLink
            key={product.id}
            className="group flex flex-col"
            href={`/products/${product.handle}`}
          >
            <div className="relative aspect-square overflow-hidden border border-divider bg-zinc-50 transition-colors group-hover:border-primary">
              {product.imageSrc ? (
                <Image
                  fill
                  alt={product.title}
                  className={
                    product.imageSrc.startsWith("/icons/")
                      ? "object-contain p-8"
                      : "object-cover transition-transform duration-500 group-hover:scale-105"
                  }
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  src={product.imageSrc}
                />
              ) : (
                <div className="flex h-full items-center justify-center text-default-200 text-5xl">
                  ◆
                </div>
              )}
            </div>
            <div className="pt-3 px-0.5 flex flex-col gap-1 flex-1">
              <p className="hidden sm:block text-[10px] font-semibold uppercase tracking-widest text-default-400">
                {product.categoryLabel}
              </p>
              <p className="text-sm font-bold uppercase tracking-wide leading-snug line-clamp-2 text-foreground">
                {product.title}
              </p>
              <div className="mt-auto pt-2">
                {product.minPrice ? (
                  <span className="text-sm font-bold text-primary">
                    From {product.minPrice}
                  </span>
                ) : (
                  <span className="text-sm text-default-400">
                    Contact for pricing
                  </span>
                )}
              </div>
            </div>
          </NextLink>
        ))}
      </div>
    </>
  );
}
