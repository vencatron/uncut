import type { GetServerSideProps } from "next";

import { siteConfig } from "@/config/site";
import { getAllCategorizedProducts } from "@/lib/shopify";

const STATIC_PATHS = ["/", "/products", "/about", "/contact"];

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function SiteMap() {
  return null;
}

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  try {
    const categories = await getAllCategorizedProducts();
    const handles: string[] = [];
    const seen = new Set<string>();

    for (const cat of categories) {
      for (const product of cat.products) {
        if (seen.has(product.handle)) continue;
        seen.add(product.handle);
        handles.push(product.handle);
      }
    }

    if (handles.length === 0) {
      throw new Error("Shopify catalog returned no products");
    }

    const urls = [
      ...STATIC_PATHS.map((path) => `${siteConfig.url}${path}`),
      ...handles.map((handle) => `${siteConfig.url}/products/${handle}`),
    ];
    const body = [
      `<?xml version="1.0" encoding="UTF-8"?>`,
      `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
      ...urls.map((loc) => `  <url><loc>${escapeXml(loc)}</loc></url>`),
      `</urlset>`,
    ].join("\n");

    res.setHeader("Content-Type", "application/xml; charset=utf-8");
    res.setHeader(
      "Cache-Control",
      "public, s-maxage=3600, stale-while-revalidate=86400",
    );
    res.write(body);
    res.end();
  } catch (err) {
    console.error("sitemap generation failed", err);
    res.statusCode = 503;
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.setHeader("Cache-Control", "no-store");
    res.end("");
  }

  return { props: {} };
};

export default SiteMap;
