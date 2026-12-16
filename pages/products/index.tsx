import type { GetStaticProps } from "next";

import NextLink from "next/link";
import { Link } from "@heroui/link";
import { Button } from "@heroui/button";
import { Chip } from "@heroui/chip";

import { ProductCard } from "@/components/ProductCard";
import { title, subtitle } from "@/components/primitives";
import { BUYER_CATEGORIES, categoryPath } from "@/config/categories";
import DefaultLayout from "@/layouts/default";
import { siteConfig } from "@/config/site";
import {
  catalogRevalidateSeconds,
  getAllCategorizedProducts,
  slimCollection,
} from "@/lib/shopify";
import { SlimProduct, SlimProductCollection } from "@/types";

interface ProductsPageProps {
  categories: SlimProductCollection[];
}

interface DisplayProduct extends SlimProduct {
  categoryHandle: string;
  categoryLabel: string;
}

export default function ProductsPage({ categories }: ProductsPageProps) {
  // Build a deduplicated flat product list with category metadata
  const allProducts: DisplayProduct[] = [];
  const seen = new Set<number>();

  for (const cat of categories) {
    for (const p of cat.products) {
      if (!seen.has(p.id)) {
        seen.add(p.id);
        allProducts.push({
          ...p,
          categoryHandle: cat.handle,
          categoryLabel: cat.label,
        });
      }
    }
  }

  return (
    <DefaultLayout
      canonicalPath="/products"
      description={siteConfig.productsDescription}
      title={siteConfig.productsTitle}
    >
      {/* Background */}
      <div aria-hidden className="fixed inset-0 -z-20 bg-[#FAFAFA]" />
      <div aria-hidden className="fixed inset-0 -z-10 pointer-events-none">
        <div className="absolute -top-32 -right-32 h-[500px] w-[500px] rounded-full bg-slate-300 opacity-15 blur-[140px]" />
      </div>

      <section className="py-12 md:py-16">
        {/* Header */}
        <div className="mb-10">
          <Chip
            className="text-xs font-semibold uppercase tracking-widest mb-4"
            color="primary"
            radius="none"
            variant="bordered"
          >
            Full Catalog
          </Chip>
          <h1 className={title({ size: "lg", fullWidth: true })}>
            <span className={title({ size: "lg" })}>Our </span>
            <span className={title({ color: "steel", size: "lg" })}>
              Products
            </span>
          </h1>
          <p className={subtitle({ class: "mt-4 max-w-3xl" })}>
            Stretch film, machine and hand tape, labels, PPE, janitorial
            supplies, paper products, and thermal transfer overprint ribbons.
          </p>
        </div>

        <nav aria-label="Supplies" className="mb-10">
          <ul className="flex flex-col gap-2">
            {BUYER_CATEGORIES.map((category) => (
              <li key={category.handle}>
                <NextLink
                  className="text-sm font-semibold text-primary"
                  href={categoryPath(category.handle)}
                >
                  {category.label}
                </NextLink>
              </li>
            ))}
          </ul>
        </nav>

        {/* Grid */}
        {allProducts.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {allProducts.map((product) => (
              <ProductCard
                key={product.id}
                handle={product.handle}
                imageSrc={product.imageSrc}
                kicker={product.categoryLabel}
                meta={
                  product.variantCount > 1
                    ? `${product.variantCount} options`
                    : undefined
                }
                minPrice={product.minPrice}
                title={product.title}
              />
            ))}
          </div>
        ) : (
          <div className="py-24 text-center">
            <p className="text-default-400 text-sm uppercase tracking-wider">
              No products found in this category.
            </p>
          </div>
        )}

        {/* Bottom CTA */}
        <div className="mt-16 border-t border-divider pt-12 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <p className="font-bold text-sm uppercase tracking-wide text-foreground mb-1">
              Need a custom quote?
            </p>
            <p className="text-sm text-default-500">
              Volume orders, custom specs, or can&apos;t find what you need —
              we&apos;ll sort it out.
            </p>
          </div>
          <Button
            as={Link}
            className="shrink-0 px-10 font-semibold uppercase tracking-wider"
            color="primary"
            href={siteConfig.links.contact}
            radius="none"
            size="lg"
          >
            Bulk Order Quote
          </Button>
        </div>
      </section>
    </DefaultLayout>
  );
}

export const getStaticProps: GetStaticProps<ProductsPageProps> = async () => {
  const fullCategories = await getAllCategorizedProducts();
  const categories = fullCategories.map(slimCollection);

  return {
    props: { categories },
    revalidate: catalogRevalidateSeconds(),
  };
};
