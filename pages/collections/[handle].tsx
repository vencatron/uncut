import type { GetStaticPaths, GetStaticProps } from "next";

import NextLink from "next/link";
import { Button } from "@heroui/button";
import { Chip } from "@heroui/chip";
import { Link } from "@heroui/link";

import { ProductCard } from "@/components/ProductCard";
import { title } from "@/components/primitives";
import {
  BUYER_CATEGORIES,
  categoryPath,
  getBuyerCategory,
} from "@/config/categories";
import { siteConfig } from "@/config/site";
import DefaultLayout from "@/layouts/default";
import { getCollectionSeo } from "@/lib/shopify-storefront";
import {
  catalogRevalidateSeconds,
  COLLECTIONS,
  getCollectionProducts,
  getRemoteCollections,
  ShopifyTemporaryError,
  slimProduct,
} from "@/lib/shopify";
import { breadcrumbJsonLd, stripHtml } from "@/lib/seo";
import { SlimProduct } from "@/types";

interface CollectionPageProps {
  handle: string;
  label: string;
  pageTitle: string;
  pageDescription: string;
  intro: string;
  products: SlimProduct[];
  quoteOnly: boolean;
}

export default function CollectionPage({
  handle,
  label,
  pageTitle,
  pageDescription,
  intro,
  products,
  quoteOnly,
}: CollectionPageProps) {
  return (
    <DefaultLayout
      canonicalPath={`/collections/${handle}`}
      description={pageDescription}
      jsonLd={breadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: "Products", path: "/products" },
        { name: label, path: `/collections/${handle}` },
      ])}
      title={pageTitle}
    >
      <div aria-hidden className="fixed inset-0 -z-20 bg-[#FAFAFA]" />
      <div aria-hidden className="fixed inset-0 -z-10 pointer-events-none">
        <div className="absolute -top-32 -right-32 h-[500px] w-[500px] rounded-full bg-slate-300 opacity-15 blur-[140px]" />
      </div>

      <nav className="pt-6 pb-2 flex flex-wrap items-center gap-1 text-xs font-semibold uppercase tracking-wider text-default-400">
        <NextLink
          className="hover:text-primary transition-colors py-2 inline-flex items-center"
          href="/"
        >
          Home
        </NextLink>
        <span>/</span>
        <NextLink
          className="hover:text-primary transition-colors py-2 inline-flex items-center"
          href="/products"
        >
          Products
        </NextLink>
        <span>/</span>
        <span className="text-foreground py-2 inline-flex items-center">
          {label}
        </span>
      </nav>

      <section className="py-8 md:py-12">
        <div className="mb-10">
          <Chip
            className="text-xs font-semibold uppercase tracking-widest mb-4"
            color="primary"
            radius="none"
            variant="bordered"
          >
            Collection
          </Chip>
          <h1 className={title({ size: "lg", fullWidth: true })}>
            <span className={title({ size: "lg" })}>{label}</span>
          </h1>
          {intro ? (
            <p className="mt-4 max-w-3xl text-base leading-relaxed text-default-600">
              {intro}
            </p>
          ) : null}
        </div>

        {products.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                handle={product.handle}
                imageSrc={product.imageSrc}
                minPrice={product.minPrice}
                title={product.title}
              />
            ))}
          </div>
        ) : (
          <div className="py-24 text-center">
            <p className="text-default-500 text-sm leading-relaxed">
              {quoteOnly
                ? "Tell us the size and case count. We will quote it."
                : "No products found in this category."}
            </p>
            <Button
              as={Link}
              className="mt-6 font-semibold uppercase tracking-wider"
              color="primary"
              href={siteConfig.links.contact}
              radius="none"
            >
              Ask about {label}
            </Button>
          </div>
        )}
      </section>

      <nav
        aria-label="Other supplies"
        className="border-t border-divider py-10"
      >
        <h2 className="text-sm font-bold uppercase tracking-wider text-default-400">
          Other supplies
        </h2>
        <ul className="mt-4 flex flex-col gap-2">
          {BUYER_CATEGORIES.filter(
            (category) => category.handle !== handle,
          ).map((category) => (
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
    </DefaultLayout>
  );
}

export const getStaticPaths: GetStaticPaths = async () => {
  // Known collection URLs are rendered on the first request, same as products.
  return {
    paths: [],
    fallback: "blocking",
  };
};

export const getStaticProps: GetStaticProps<CollectionPageProps> = async ({
  params,
}) => {
  const handle = params?.handle as string;
  const buyer = getBuyerCategory(handle);
  const known = COLLECTIONS.find((collection) => collection.handle === handle);
  let remote:
    | { handle: string; title: string; description: string }
    | undefined;
  let products: ReturnType<typeof slimProduct>[] = [];
  let shopifyFailed = false;

  try {
    const remoteCollections = await getRemoteCollections();

    remote = remoteCollections.find(
      (collection) => collection.handle === handle,
    );
    products = (await getCollectionProducts(handle)).map(slimProduct);
  } catch (error) {
    if (!(error instanceof ShopifyTemporaryError)) throw error;
    shopifyFailed = true;
  }

  if (!known && !buyer && !remote && products.length === 0) {
    const { resolveStorefrontRedirect } = await import(
      "@/lib/shopify-redirect.server"
    );
    const target = await resolveStorefrontRedirect(`/collections/${handle}`);

    if (target) {
      return {
        redirect: { destination: target, permanent: true },
        revalidate: 3600,
      };
    }

    return { notFound: true, revalidate: 3600 };
  }

  const label = buyer?.label ?? known?.label ?? remote?.title ?? handle;
  const intro =
    buyer?.intro || known?.description || stripHtml(remote?.description || "");
  let pageTitle = buyer?.title || label;
  let pageDescription =
    buyer?.description || intro || `${label} from ${siteConfig.name}.`;

  if (!buyer) {
    const seo = await getCollectionSeo(handle);

    if (seo?.title) pageTitle = seo.title;
    if (seo?.description) pageDescription = seo.description;
  }

  return {
    props: {
      handle,
      label,
      pageTitle,
      pageDescription,
      intro,
      products,
      quoteOnly: buyer?.quoteOnly === true,
    },
    revalidate: shopifyFailed ? 60 : catalogRevalidateSeconds(),
  };
};
