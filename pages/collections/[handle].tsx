import type { GetStaticPaths, GetStaticProps } from "next";

import Image from "next/image";
import NextLink from "next/link";
import { Button } from "@heroui/button";
import { Chip } from "@heroui/chip";
import { Link } from "@heroui/link";

import { title, subtitle } from "@/components/primitives";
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
}

export default function CollectionPage({
  handle,
  label,
  pageTitle,
  pageDescription,
  intro,
  products,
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
            <p className={subtitle({ class: "mt-4 max-w-xl" })}>{intro}</p>
          ) : null}
        </div>

        {products.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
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
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                      src={product.imageSrc}
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-default-200 text-5xl">
                      ◆
                    </div>
                  )}
                </div>
                <div className="pt-3 px-0.5 flex flex-col gap-1 flex-1">
                  <p className="text-sm font-bold uppercase tracking-wide leading-snug line-clamp-2 text-foreground">
                    {product.title}
                  </p>
                  <div className="mt-auto pt-2">
                    {product.minPrice ? (
                      <span className="text-sm font-bold text-primary">
                        From {product.minPrice}
                      </span>
                    ) : (
                      <Link
                        className="text-sm text-primary font-medium"
                        href={siteConfig.links.contact}
                        onClick={(event) => event.stopPropagation()}
                      >
                        Contact for pricing
                      </Link>
                    )}
                  </div>
                </div>
              </NextLink>
            ))}
          </div>
        ) : (
          <div className="py-24 text-center">
            <p className="text-default-400 text-sm uppercase tracking-wider">
              No products found in this category.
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

  if (!known && !remote && products.length === 0) {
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

  const label = known?.label ?? remote?.title ?? handle;
  const intro = known?.description || stripHtml(remote?.description || "");
  const seo = await getCollectionSeo(handle);
  const pageTitle = seo?.title || label;
  const pageDescription =
    seo?.description || intro || `${label} from ${siteConfig.name}.`;

  return {
    props: {
      handle,
      label,
      pageTitle,
      pageDescription,
      intro,
      products,
    },
    revalidate: shopifyFailed ? 60 : catalogRevalidateSeconds(),
  };
};
