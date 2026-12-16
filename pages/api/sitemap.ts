import type { NextApiRequest, NextApiResponse } from "next";

import { BUYER_CATEGORIES } from "@/config/categories";
import { INDUSTRIES } from "@/config/industries";
import { siteConfig } from "@/config/site";
import {
  COLLECTIONS,
  getAllProducts,
  getRemoteCollections,
} from "@/lib/shopify";

function xmlEscape(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export default async function handler(
  _req: NextApiRequest,
  res: NextApiResponse,
) {
  let products: Awaited<ReturnType<typeof getAllProducts>> = [];
  let remoteCollections: Awaited<ReturnType<typeof getRemoteCollections>> = [];

  try {
    [products, remoteCollections] = await Promise.all([
      getAllProducts(),
      getRemoteCollections(),
    ]);
  } catch {
    products = [];
    remoteCollections = [];
  }

  const collectionHandles = new Set<string>([
    ...COLLECTIONS.map((collection) => collection.handle),
    ...BUYER_CATEGORIES.map((category) => category.handle),
    ...remoteCollections.map((collection) => collection.handle),
  ]);

  collectionHandles.delete("frontpage");

  const paths = [
    "/",
    "/products",
    "/about",
    "/contact",
    "/industries",
    ...INDUSTRIES.map((industry) => `/industries/${industry.slug}`),
    ...Array.from(collectionHandles).map((handle) => `/collections/${handle}`),
    ...products.map((product) => `/products/${product.handle}`),
  ];

  const urls = paths
    .map(
      (path) =>
        `  <url><loc>${xmlEscape(`${siteConfig.url}${path}`)}</loc></url>`,
    )
    .join("\n");

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;

  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  res.setHeader(
    "Cache-Control",
    "public, s-maxage=3600, stale-while-revalidate=86400",
  );
  res.status(200).send(body);
}
