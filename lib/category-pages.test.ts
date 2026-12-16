import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";

import {
  BUYER_CATEGORIES,
  LEGACY_CATEGORY_HANDLES,
} from "../config/categories.ts";
import { siteConfig } from "../config/site.ts";

import {
  DESCRIPTION_MAX,
  TITLE_MAX,
  formatDocumentTitle,
  sentenceCount,
} from "./seo-text.ts";

const FORBIDDEN = [
  /claremont/i,
  /pomona/i,
  /deep inventory/i,
  /inventory deep/i,
  /overprinter/i,
  /\bTTR Ribbon\b/,
  /\bqspac\b/i,
  /safety zone/i,
  /\bshowa\b/i,
  /\bdupont\b/i,
  /\btyvek\b/i,
  /\blifeguard\b/i,
];

function source(path: string): string {
  return readFileSync(new URL(path, import.meta.url), "utf8");
}

function documentTitle(value: string): string {
  return formatDocumentTitle(value, siteConfig.name);
}

function collectionHandles(): string[] {
  const shopify = source("../lib/shopify.ts");
  const block = shopify.slice(
    shopify.indexOf("export const COLLECTIONS"),
    shopify.indexOf("async function findInCatalog"),
  );

  return [...block.matchAll(/handle: "([^"]+)"/g)].map((match) => match[1]);
}

describe("buyer category pages", () => {
  it("gives each requested topic a unique title, description, and intro", () => {
    const handles = BUYER_CATEGORIES.map((category) => category.handle);

    assert.deepEqual(handles, [
      "stretch-shrink-film",
      "machine-hand-tape",
      "labels",
      "ppe",
      "janitorial-supplies",
      "paper-products",
      "ribbon",
    ]);

    const titles = new Set<string>();
    const descriptions = new Set<string>();

    for (const category of BUYER_CATEGORIES) {
      const pageTitle = documentTitle(category.title);
      const sentences = sentenceCount(category.intro);

      assert.ok(
        pageTitle.length <= TITLE_MAX,
        `${category.handle} ${pageTitle}`,
      );
      assert.ok(
        category.description.length <= DESCRIPTION_MAX,
        category.handle,
      );
      assert.ok(sentences >= 2 && sentences <= 4, category.handle);
      assert.equal(titles.has(pageTitle), false, pageTitle);
      assert.equal(descriptions.has(category.description), false);
      titles.add(pageTitle);
      descriptions.add(category.description);
    }
  });

  it("names the ribbon category in full", () => {
    const ribbon = BUYER_CATEGORIES.find(
      (category) => category.handle === "ribbon",
    );
    const shopify = source("../lib/shopify.ts");

    assert.equal(ribbon?.label, "Thermal Transfer Overprint Ribbons");
    assert.equal(ribbon?.title, "Thermal Transfer Overprint Ribbons");
    assert.match(
      shopify,
      /handle: "ribbon",\s*label: "Thermal Transfer Overprint Ribbons"/,
    );
  });

  it("quotes paper products instead of inventing a catalog grid", () => {
    const paper = BUYER_CATEGORIES.find(
      (category) => category.handle === "paper-products",
    );

    assert.equal(paper?.quoteOnly, true);
    assert.match(paper?.intro ?? "", /quote these by the case/i);
    assert.match(paper?.label ?? "", /toilet tissue/);
    assert.match(paper?.description ?? "", /toilet seat covers/);
  });
});

describe("legacy category redirects", () => {
  it("sends every old product filter to its collection URL", () => {
    assert.deepEqual(
      [...LEGACY_CATEGORY_HANDLES].sort(),
      collectionHandles().sort(),
    );

    const middleware = source("../middleware.ts");

    assert.match(middleware, /LEGACY_CATEGORY_HANDLES/);
    assert.match(middleware, /\/collections\/\$\{category\}/);
    assert.match(middleware, /url\.search = ""/);
  });
});

describe("public copy limits", () => {
  it("keeps industry titles and descriptions within the search limits", () => {
    const industries = source("../config/industries.ts");
    const names = [...industries.matchAll(/\n\s+name: "([^"]+)"/g)].map(
      (match) => match[1],
    );
    const descriptions = [
      ...industries.matchAll(/\n\s+description:\s*\n\s+"([^"]+)"/g),
    ].map((match) => match[1]);

    assert.ok(names.length >= 6);
    assert.equal(descriptions.length, names.length);

    for (const name of names) {
      const formatted = documentTitle(name);

      assert.ok(formatted.length <= TITLE_MAX, formatted);
    }

    for (const description of descriptions) {
      assert.ok(description.length <= DESCRIPTION_MAX, description);
    }
  });

  it("does not publish banned phrases or supplier brands", () => {
    const files = [
      "../config/categories.ts",
      "../config/site.ts",
      "../config/industries.ts",
      "../pages/about/index.tsx",
      "../pages/index.tsx",
      "../pages/contact/index.tsx",
      "../pages/products/index.tsx",
      "../pages/collections/[handle].tsx",
      "../components/CategoryGrid.tsx",
      "../components/navbar.tsx",
      "../layouts/default.tsx",
      "../lib/shopify.ts",
      "../lib/recommendations.ts",
    ];
    const blob = files
      .map((file) => source(file))
      .join("\n")
      .replace(/const SUPPLIER_BRAND =[\s\S]*?;\n/, "");

    for (const pattern of FORBIDDEN) {
      assert.equal(pattern.test(blob), false, pattern.source);
    }
  });
});
