import type { GetStaticProps } from "next";

import NextLink from "next/link";
import { Chip } from "@heroui/chip";

import { IndustryFaqList, IndustryQuote } from "@/components/IndustrySections";
import { title, subtitle } from "@/components/primitives";
import {
  COMPANY_OFFERING,
  INDEX_FAQS,
  INDUSTRIES,
  PLANT_THEMES,
  quoteFaq,
} from "@/config/industries";
import { siteConfig } from "@/config/site";
import DefaultLayout from "@/layouts/default";
import { selectIndustryProducts } from "@/lib/industries";
import { breadcrumbJsonLd, faqPageJsonLd } from "@/lib/seo";
import { getAllCategorizedProducts } from "@/lib/shopify";

interface IndustriesIndexProps {
  counts: Record<string, number>;
}

export default function IndustriesIndexPage({ counts }: IndustriesIndexProps) {
  const faqs = [
    {
      question: "What does Uncut Packaging sell?",
      answer: `${COMPANY_OFFERING} Established in ${siteConfig.foundingYear} at ${siteConfig.addressLine}. Email ${siteConfig.email}.`,
    },
    ...INDEX_FAQS,
    quoteFaq(),
  ];

  return (
    <DefaultLayout
      canonicalPath="/industries"
      description="Industries served from La Verne, CA. Shrink wrap, machine and hand tape, labels, PPE, janitorial supplies, and thermal transfer overprint ribbons for food and beverage plants."
      jsonLd={[
        breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Industries", path: "/industries" },
        ]),
        faqPageJsonLd(faqs),
      ]}
      title="Industries We Serve"
    >
      <div aria-hidden className="fixed inset-0 -z-20 bg-[#FAFAF9]" />
      <div aria-hidden className="fixed inset-0 -z-10 pointer-events-none">
        <div className="absolute -top-32 -left-32 h-[500px] w-[500px] rounded-full bg-zinc-300 opacity-20 blur-[140px]" />
        <div className="absolute bottom-1/3 -right-48 h-[400px] w-[400px] rounded-full bg-slate-200 opacity-25 blur-[120px]" />
      </div>

      <section className="py-12 md:py-20">
        <Chip
          className="text-xs font-semibold uppercase tracking-widest mb-4"
          color="primary"
          radius="none"
          variant="bordered"
        >
          Industries
        </Chip>
        <div className="max-w-3xl">
          <h1 className={title({ size: "lg", fullWidth: true })}>
            <span className={title({ size: "lg" })}>Industries we </span>
            <span className={title({ color: "steel", size: "lg" })}>
              serve.
            </span>
          </h1>
          <p className={subtitle({ class: "mt-5" })}>
            {COMPANY_OFFERING} Established in {siteConfig.foundingYear} at{" "}
            {siteConfig.addressLine}.
          </p>
        </div>
        <ul className="mt-8 flex flex-wrap gap-2">
          {PLANT_THEMES.map((theme) => (
            <li
              key={theme}
              className="border border-divider px-3 py-2 text-xs font-semibold uppercase tracking-wide text-foreground"
            >
              {theme}
            </li>
          ))}
        </ul>
      </section>

      <section className="border-t border-divider py-16 md:py-20">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {INDUSTRIES.map((industry) => {
            const count = counts[industry.slug] ?? 0;

            return (
              <NextLink
                key={industry.slug}
                className="group flex flex-col border border-divider p-6 transition-colors hover:border-primary"
                href={`/industries/${industry.slug}`}
              >
                <p className="text-[10px] font-semibold uppercase tracking-widest text-primary">
                  Industry
                </p>
                <h2 className="mt-3 font-bold text-lg uppercase tracking-wide text-foreground">
                  {industry.name}
                </h2>
                <p className="mt-3 text-sm text-default-500 leading-relaxed flex-1">
                  {industry.summary}
                </p>
                <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-primary">
                  {count > 0 ? `${count} catalog items` : "View page"} →
                </p>
              </NextLink>
            );
          })}
        </div>
      </section>

      <IndustryFaqList faqs={faqs} />
      <IndustryQuote />
    </DefaultLayout>
  );
}

export const getStaticProps: GetStaticProps<
  IndustriesIndexProps
> = async () => {
  const collections = await getAllCategorizedProducts();
  const counts: Record<string, number> = {};

  for (const industry of INDUSTRIES) {
    counts[industry.slug] = selectIndustryProducts(
      collections,
      industry.sources,
    ).length;
  }

  return {
    props: { counts },
    revalidate: 3600,
  };
};
