import NextHead from "next/head";
import { useRouter } from "next/router";

import { siteConfig } from "@/config/site";
import { absoluteUrl } from "@/lib/seo";

interface HeadProps {
  title?: string;
  description?: string;
  canonicalPath?: string;
  image?: string;
  ogType?: "website" | "product";
  jsonLd?: unknown;
}

function withSiteName(title: string | undefined): string {
  if (!title) return siteConfig.name;
  if (title.toLowerCase().includes(siteConfig.name.toLowerCase())) return title;

  return `${title} | ${siteConfig.name}`;
}

function jsonLdBlocks(jsonLd: unknown): unknown[] {
  if (jsonLd == null) return [];

  return Array.isArray(jsonLd) ? jsonLd : [jsonLd];
}

export const Head = ({
  title,
  description,
  canonicalPath,
  image,
  ogType = "website",
  jsonLd,
}: HeadProps) => {
  const router = useRouter();
  const pageTitle = withSiteName(title);
  const pageDescription = description || siteConfig.description;
  const path =
    canonicalPath ?? router.asPath.split("#")[0]?.split("?")[0] ?? "/";
  const canonicalUrl = absoluteUrl(path || "/");
  const imageUrl = absoluteUrl(image || siteConfig.ogImage);
  const verification = process.env.NEXT_PUBLIC_GSC_VERIFICATION?.trim();
  const blocks = jsonLdBlocks(jsonLd);

  return (
    <NextHead>
      <title>{pageTitle}</title>
      <meta content={pageDescription} name="description" />
      <link href={canonicalUrl} rel="canonical" />
      <meta content={pageTitle} property="og:title" />
      <meta content={ogType} property="og:type" />
      <meta content={pageDescription} property="og:description" />
      <meta content={canonicalUrl} property="og:url" />
      <meta content={siteConfig.name} property="og:site_name" />
      <meta content={imageUrl} property="og:image" />
      <meta content={pageTitle} property="og:image:alt" />
      <meta content="summary_large_image" name="twitter:card" />
      <meta content={pageTitle} name="twitter:title" />
      <meta content={pageDescription} name="twitter:description" />
      <meta content={imageUrl} name="twitter:image" />
      {verification ? (
        <meta content={verification} name="google-site-verification" />
      ) : null}
      <meta
        key="viewport"
        content="width=device-width, initial-scale=1.0, viewport-fit=cover"
        name="viewport"
      />
      <link href="/favicon.ico" rel="icon" />
      {blocks.map((block, index) => (
        <script
          // JSON-LD blocks are generated in code, not from raw HTML.
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(block).replace(/</g, "\\u003c"),
          }}
          key={`jsonld-${index}`}
          type="application/ld+json"
        />
      ))}
    </NextHead>
  );
};
