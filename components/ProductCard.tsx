import Image from "next/image";
import NextLink from "next/link";
import { Button } from "@heroui/button";

import { useQuote } from "@/components/QuoteProvider";

export interface ProductCardProps {
  title: string;
  handle: string;
  imageSrc: string | null;
  href?: string;
  minPrice?: string | null;
  kicker?: string;
  eyebrow?: string;
  meta?: string;
  imageSizes?: string;
}

export function ProductCard({
  title,
  handle,
  imageSrc,
  href,
  minPrice,
  kicker,
  eyebrow,
  meta,
  imageSizes = "(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw",
}: ProductCardProps) {
  const { openQuote } = useQuote();

  return (
    <article className="group flex h-full flex-col">
      {eyebrow ? (
        <p className="mb-1.5 text-xs font-bold uppercase tracking-widest text-primary">
          {eyebrow}
        </p>
      ) : null}
      <NextLink
        className="flex flex-1 flex-col"
        href={href ?? `/products/${handle}`}
      >
        <div className="relative aspect-square overflow-hidden border border-divider bg-zinc-50 transition-colors group-hover:border-primary">
          {imageSrc ? (
            <Image
              fill
              alt={title}
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              sizes={imageSizes}
              src={imageSrc}
            />
          ) : (
            <div className="flex h-full items-center justify-center text-5xl text-default-200">
              ◆
            </div>
          )}
        </div>
        <div className="flex flex-1 flex-col gap-1 px-0.5 pt-3">
          {kicker ? (
            <p className="hidden text-[10px] font-semibold uppercase tracking-widest text-default-400 sm:block">
              {kicker}
            </p>
          ) : null}
          <p className="line-clamp-2 text-sm font-bold uppercase leading-snug tracking-wide text-foreground">
            {title}
          </p>
          <div className="mt-auto flex items-center justify-between pt-2">
            {minPrice ? (
              <span className="text-sm font-bold text-primary">
                From {minPrice}
              </span>
            ) : (
              <span className="text-sm font-medium text-primary">
                Contact for pricing
              </span>
            )}
            {meta ? (
              <span className="hidden text-xs tabular-nums text-default-400 sm:inline">
                {meta}
              </span>
            ) : null}
          </div>
        </div>
      </NextLink>
      <Button
        aria-label={`Request a quote for ${title}`}
        className="mt-3 min-h-11 w-full text-xs font-semibold uppercase tracking-wider"
        color="primary"
        radius="none"
        onPress={() => openQuote({ handle, title })}
      >
        Request a Quote
      </Button>
    </article>
  );
}
