import Image from "next/image";
import NextLink from "next/link";

import { BUYER_CATEGORIES, categoryPath } from "@/config/categories";

function PaperIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-full w-full text-foreground"
      fill="none"
      viewBox="0 0 64 64"
    >
      <rect
        height="36"
        rx="2"
        stroke="currentColor"
        strokeWidth="2"
        width="26"
        x="12"
        y="16"
      />
      <path
        d="M20 28h12M20 36h12M20 44h8"
        stroke="currentColor"
        strokeWidth="2"
      />
      <rect
        height="36"
        rx="2"
        stroke="currentColor"
        strokeWidth="2"
        width="26"
        x="26"
        y="10"
      />
    </svg>
  );
}

export function CategoryGrid() {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
      {BUYER_CATEGORIES.map((cat) => (
        <NextLink
          key={cat.handle}
          className="group block"
          href={categoryPath(cat.handle)}
        >
          <div
            className="
              category-tile
              flex items-center gap-5 rounded-xl p-5
              bg-gradient-to-br from-zinc-100 to-zinc-200
              border border-zinc-300
              shadow-sm
              transition-all duration-300
              group-hover:border-primary group-hover:shadow-md group-hover:from-zinc-50 group-hover:to-zinc-150
              active:scale-[0.98] group-active:border-primary
            "
          >
            <div className="relative h-16 w-16 flex-shrink-0 transition-transform duration-300 group-hover:scale-110">
              {cat.icon ? (
                <Image
                  fill
                  alt=""
                  className="object-contain"
                  sizes="64px"
                  src={cat.icon}
                />
              ) : (
                <PaperIcon />
              )}
            </div>
            <div className="min-w-0">
              <p className="font-black text-sm sm:text-base uppercase tracking-wide leading-tight text-foreground">
                {cat.label}
              </p>
              <p className="mt-1 text-xs sm:text-sm uppercase tracking-wider text-zinc-500 leading-snug">
                {cat.tagline}
              </p>
            </div>
          </div>
        </NextLink>
      ))}
    </div>
  );
}
