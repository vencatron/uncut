import type { GetStaticProps } from "next";
import type { BrandImages } from "@/config/brand";

import Image from "next/image";
import { Link } from "@heroui/link";
import { Button } from "@heroui/button";
import { Chip } from "@heroui/chip";

import { title, subtitle } from "@/components/primitives";
import { ProductCard } from "@/components/ProductCard";
import { TrustStrip } from "@/components/TrustStrip";
import { WarehouseSection } from "@/components/WarehouseSection";
import DefaultLayout from "@/layouts/default";
import { siteConfig } from "@/config/site";
import {
  catalogRevalidateSeconds,
  getAllCategorizedProducts,
  slimCollection,
} from "@/lib/shopify";
import { SlimProductCollection } from "@/types";
import { CategoryGrid } from "@/components/CategoryGrid";

interface HomePageProps {
  categories: SlimProductCollection[];
  brand: BrandImages;
}

const FEATURED_MIX: { handle: string; count: number }[] = [
  { handle: "tape", count: 1 },
  { handle: "gloves", count: 1 },
  { handle: "aprons-gowns-coats", count: 1 },
];

// High-quality scraped images override Shopify product photos per category
const FEATURED_IMAGE_OVERRIDES: Record<string, string> = {
  tape: "/featured/tape-product.jpg",
  labels: "/featured/labels-box.jpg",
  ribbon: "/featured/ribbon-product.jpg",
  gloves: "/featured/gloves-hero.jpg",
};

// Pinned items always appear first, regardless of Shopify collection data
const PINNED_FEATURED = [
  {
    id: "pinned-labels",
    title: "Stock Labels",
    handle: "labels",
    vendor: "",
    imageSrc: "/featured/labels-box.jpg",
    minPrice: null,
    variantCount: 0,
    href: "/collections/labels",
  },
];

export default function IndexPage({ categories, brand }: HomePageProps) {
  const featuredProducts = [
    ...PINNED_FEATURED,
    ...FEATURED_MIX.flatMap(({ handle, count }) => {
      const cat = categories.find((c) => c.handle === handle);

      return (cat?.products.slice(0, count) ?? []).map((p) => ({
        ...p,
        imageSrc: FEATURED_IMAGE_OVERRIDES[handle] ?? p.imageSrc,
      }));
    }),
  ];

  return (
    <DefaultLayout canonicalPath="/" description={siteConfig.description}>
      {/* Background */}
      <div aria-hidden className="fixed inset-0 -z-20 bg-[#FAFAFA]" />
      <div aria-hidden className="fixed inset-0 -z-10 pointer-events-none">
        <div className="absolute -top-32 -right-32 h-[600px] w-[600px] rounded-full bg-slate-300 opacity-20 blur-[140px]" />
        <div className="absolute top-1/2 -left-48 h-[500px] w-[500px] rounded-full bg-zinc-200 opacity-25 blur-[120px]" />
        <div className="absolute bottom-0 left-1/3 h-[350px] w-[350px] rounded-full bg-slate-200 opacity-20 blur-[100px]" />
      </div>

      {/* Hero */}
      <section className="relative flex flex-col items-center justify-center gap-4 sm:gap-6 py-16 text-center md:py-24 overflow-hidden">
        {brand.homeHero ? (
          <Image
            fill
            priority
            alt={brand.homeHero.alt}
            className="object-cover"
            sizes="100vw"
            src={brand.homeHero.src}
          />
        ) : (
          <video
            aria-hidden
            autoPlay
            loop
            muted
            playsInline
            className="absolute inset-0 h-full w-full object-cover"
          >
            <source src="/uncut-packaging-v7.mp4" type="video/mp4" />
          </video>
        )}
        {/* Dark overlay for readability */}
        <div aria-hidden className="absolute inset-0 bg-black/50" />

        {/* Content */}
        <Chip
          className="relative z-10 text-xs font-semibold uppercase tracking-widest"
          color="primary"
          radius="none"
          variant="bordered"
        >
          PPE & Packaging Supplies
        </Chip>
        <div className="relative z-10 inline-block max-w-4xl">
          <h1 className={title({ fullWidth: true, size: "xl" })}>
            <span className={`${title({ size: "xl" })} text-white`}>
              Protect Your Team.
            </span>
            <br />
            <span className={title({ color: "steel", size: "xl" })}>
              Ship with Confidence.
            </span>
          </h1>
          <p
            className={subtitle({
              fullWidth: true,
              class: "mx-auto mt-6 max-w-3xl text-center text-white/80",
            })}
          >
            Shrink wrap, machine and hand tape, labels, PPE, janitorial
            supplies, and thermal transfer overprint ribbons for food and
            beverage manufacturers.
          </p>
        </div>
        <div className="relative z-10 mt-4 flex flex-col sm:flex-row justify-center gap-4 w-full px-4 sm:px-0">
          <Button
            as={Link}
            className="w-full sm:w-auto px-8 font-semibold uppercase tracking-wider"
            color="primary"
            href="/products"
            radius="none"
            size="lg"
          >
            Shop All Products
          </Button>
          <Button
            as={Link}
            className="w-full sm:w-auto border-white/60 px-8 font-semibold uppercase tracking-wider text-white hover:border-white hover:text-white"
            href={siteConfig.links.contact}
            radius="none"
            size="lg"
            variant="bordered"
          >
            Bulk Order Quote
          </Button>
        </div>
      </section>

      {/* Category Showcase */}
      <section className="pb-16 md:pb-20">
        <div className="mb-8 flex items-end justify-between">
          <h2 className={title({ size: "md" })}>
            <span className={title({ size: "md" })}>Shop by </span>
            <span className={title({ color: "steel", size: "md" })}>
              Category
            </span>
          </h2>
          <Link
            className="text-sm font-semibold uppercase tracking-wider text-primary hidden sm:block py-2 inline-block"
            href="/products"
          >
            View All →
          </Link>
        </div>
        <CategoryGrid />
        <div className="mt-4 text-center sm:hidden">
          <Link
            className="text-sm font-semibold uppercase tracking-wider text-primary"
            href="/products"
          >
            View All Products →
          </Link>
        </div>
      </section>

      {/* Featured Products */}
      <section className="border-t border-divider py-16 md:py-20">
        <div className="mb-8 flex items-end justify-between">
          <h2 className={title({ size: "md" })}>
            <span className={title({ size: "md" })}>Featured </span>
            <span className={title({ color: "charcoal", size: "md" })}>
              Products
            </span>
          </h2>
          <Link
            className="text-sm font-semibold uppercase tracking-wider text-primary hidden sm:block py-2 inline-block"
            href="/products"
          >
            Full Catalog →
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {featuredProducts.map((product) => (
            <ProductCard
              key={product.id}
              handle={product.handle}
              href={
                "href" in product && product.href ? product.href : undefined
              }
              imageSizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              imageSrc={product.imageSrc}
              minPrice={product.minPrice}
              title={product.title}
            />
          ))}
        </div>
        <div className="mt-10 text-center">
          <Button
            as={Link}
            className="px-10 font-semibold uppercase tracking-wider"
            color="primary"
            href="/products"
            radius="none"
            variant="bordered"
          >
            Browse Full Catalog
          </Button>
        </div>
      </section>

      <TrustStrip photos={brand.trust} />
      <WarehouseSection images={[]} />

      {/* CTA */}
      <section className="border-t border-divider py-16 md:py-24">
        <div className="mx-auto flex max-w-2xl flex-col items-center gap-6 text-center">
          <h2 className={title({ size: "md" })}>
            <span className={title({ size: "md" })}>Ready to </span>
            <span className={title({ color: "steel", size: "md" })}>
              Place an Order?
            </span>
          </h2>
          <p className={subtitle({ class: "mx-auto text-center" })}>
            Get in touch and we&apos;ll put together the right package for your
            operation — fast.
          </p>
          <Button
            as={Link}
            className="px-12 font-semibold uppercase tracking-widest"
            color="primary"
            href={siteConfig.links.contact}
            radius="none"
            size="lg"
          >
            Contact Us
          </Button>
        </div>
      </section>
    </DefaultLayout>
  );
}

export const getStaticProps: GetStaticProps<HomePageProps> = async () => {
  const fullCategories = await getAllCategorizedProducts();
  const categories = fullCategories.map(slimCollection);
  const { getBrandImages } = await import("@/lib/brand-images");

  return {
    props: { categories, brand: getBrandImages() },
    revalidate: catalogRevalidateSeconds(),
  };
};
