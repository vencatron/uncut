import type { GetStaticPaths, GetStaticProps } from "next";

import NextLink from "next/link";
import { Chip } from "@heroui/chip";

import {
  IndustryFaqList,
  IndustryProductGrid,
  IndustryQuote,
} from "@/components/IndustrySections";
import { title, subtitle } from "@/components/primitives";
import { getIndustry, INDUSTRIES, quoteFaq } from "@/config/industries";
import DefaultLayout from "@/layouts/default";
import {
  selectIndustryProducts,
  type IndustryProductCard,
} from "@/lib/industries";
import { breadcrumbJsonLd, faqPageJsonLd } from "@/lib/seo";
import { getAllCategorizedProducts } from "@/lib/shopify";

const PAIN_ICONS = ["◉", "◆", "⬟"];

interface IndustryPageProps {
  slug: string;
  products: IndustryProductCard[];
}

export default function IndustryDetailPage({
  slug,
  products,
}: IndustryPageProps) {
  const industry = getIndustry(slug);

  if (!industry) return null;

  const faqs = [...industry.faqs, quoteFaq()];
  const ogImage =
    products.find((product) => product.imageSrc)?.imageSrc ?? undefined;

  return (
    <DefaultLayout
      canonicalPath={`/industries/${industry.slug}`}
      description={industry.description}
      image={ogImage}
      jsonLd={[
        breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Industries", path: "/industries" },
          { name: industry.name, path: `/industries/${industry.slug}` },
        ]),
        faqPageJsonLd(faqs),
      ]}
      title={industry.name}
    >
      <div aria-hidden className="fixed inset-0 -z-20 bg-[#FAFAF9]" />
      <div aria-hidden className="fixed inset-0 -z-10 pointer-events-none">
        <div className="absolute -top-32 -right-32 h-[500px] w-[500px] rounded-full bg-zinc-300 opacity-20 blur-[140px]" />
        <div className="absolute bottom-0 left-1/4 h-[350px] w-[350px] rounded-full bg-slate-200 opacity-20 blur-[100px]" />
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
          href="/industries"
        >
          Industries
        </NextLink>
        <span>/</span>
        <span className="text-foreground py-2 inline-flex items-center">
          {industry.name}
        </span>
      </nav>

      <section className="py-8 md:py-12">
        <Chip
          as={NextLink}
          className="text-xs font-semibold uppercase tracking-widest mb-4"
          color="primary"
          href="/industries"
          radius="none"
          variant="bordered"
        >
          Industries
        </Chip>
        <div className="max-w-3xl">
          <h1 className={title({ size: "lg", fullWidth: true })}>
            <span className={title({ size: "lg" })}>
              {industry.headlineLead}
            </span>
            <span className={title({ color: "steel", size: "lg" })}>
              {industry.headlineAccent}
            </span>
          </h1>
          <p className={subtitle({ class: "mt-5" })}>{industry.lede}</p>
        </div>
      </section>

      <section className="border-t border-divider py-16 md:py-20">
        <h2 className={title({ size: "md", fullWidth: true })}>
          <span className={title({ size: "md" })}>On the </span>
          <span className={title({ color: "steel", size: "md" })}>
            plant floor.
          </span>
        </h2>
        <div className="mt-10 grid grid-cols-1 gap-10 md:grid-cols-2">
          {industry.painPoints.map((point, index) => (
            <div key={point.title} className="flex flex-col gap-3">
              <span className="text-2xl text-primary">
                {PAIN_ICONS[index % PAIN_ICONS.length]}
              </span>
              <h3 className="font-bold text-sm uppercase tracking-wide text-foreground">
                {point.title}
              </h3>
              <p className="text-sm text-default-500 leading-relaxed">
                {point.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-t border-divider py-16 md:py-20">
        <div className="mb-8">
          <h2 className={title({ size: "md", fullWidth: true })}>
            <span className={title({ size: "md" })}>From the </span>
            <span className={title({ color: "steel", size: "md" })}>
              catalog.
            </span>
          </h2>
          <p className="mt-4 max-w-2xl text-sm text-default-500 leading-relaxed">
            Live products for this industry, chosen by collection, product type,
            and tag.
          </p>
        </div>
        <IndustryProductGrid products={products} />
      </section>

      <IndustryFaqList faqs={faqs} />

      <section className="border-t border-divider py-16 md:py-20">
        <h2 className={title({ size: "md", fullWidth: true })}>
          <span className={title({ size: "md" })}>Other </span>
          <span className={title({ color: "steel", size: "md" })}>
            industries.
          </span>
        </h2>
        <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {INDUSTRIES.filter((item) => item.slug !== industry.slug).map(
            (item) => (
              <NextLink
                key={item.slug}
                className="flex items-center justify-between gap-3 border border-divider px-4 py-3 transition-colors hover:border-primary"
                href={`/industries/${item.slug}`}
              >
                <span className="text-sm font-semibold uppercase tracking-wide text-foreground">
                  {item.name}
                </span>
                <span className="text-primary text-xs">→</span>
              </NextLink>
            ),
          )}
        </div>
      </section>

      <IndustryQuote />
    </DefaultLayout>
  );
}

export const getStaticPaths: GetStaticPaths = async () => {
  return {
    paths: INDUSTRIES.map((industry) => ({ params: { slug: industry.slug } })),
    fallback: false,
  };
};

export const getStaticProps: GetStaticProps<IndustryPageProps> = async ({
  params,
}) => {
  const slug = typeof params?.slug === "string" ? params.slug : "";
  const industry = getIndustry(slug);

  if (!industry) {
    return { notFound: true };
  }

  const collections = await getAllCategorizedProducts();
  const products = selectIndustryProducts(collections, industry.sources);

  return {
    props: { slug, products },
    revalidate: 3600,
  };
};
