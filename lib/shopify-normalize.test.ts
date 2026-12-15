import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  classifyShopifyStatus,
  isLabelProduct,
  isValidProductHandle,
  normalizeImages,
  normalizeProduct,
  normalizeTags,
  productMatchesCollection,
} from "./shopify-normalize.ts";

function product(partial: Record<string, unknown>) {
  const normalized = normalizeProduct({
    id: 1,
    title: "Sample",
    handle: "sample",
    product_type: "",
    vendor: "",
    tags: [],
    body_html: "",
    images: [],
    variants: [{ id: 1, title: "Default", price: "1.00", sku: "SKU" }],
    options: [],
    ...partial,
  });

  if (!normalized) throw new Error("expected a product");

  return normalized;
}

describe("normalizeTags", () => {
  it("splits the string returned by the single-product JSON feed", () => {
    assert.deepEqual(normalizeTags("Labels"), ["Labels"]);
    assert.deepEqual(normalizeTags("Labels, Care Label"), [
      "Labels",
      "Care Label",
    ]);
  });

  it("keeps array tags from the collection and catalog feeds", () => {
    assert.deepEqual(normalizeTags(["Labels", "Direct Thermal"]), [
      "Labels",
      "Direct Thermal",
    ]);
  });

  it("treats null and other shapes as no tags", () => {
    assert.deepEqual(normalizeTags(null), []);
    assert.deepEqual(normalizeTags(undefined), []);
  });
});

describe("isLabelProduct", () => {
  it("matches a Labels product whose tags arrived as a string", () => {
    assert.equal(
      isLabelProduct(product({ product_type: "Labels", tags: "Labels" })),
      true,
    );
  });

  it("does not treat a Care Label ribbon tag as a labels product", () => {
    assert.equal(
      isLabelProduct(
        product({ product_type: "TTR Ribbon", tags: "Care Label, TTR" }),
      ),
      false,
    );
  });
});

describe("normalizeImages", () => {
  it("turns null and empty image lists into an empty array", () => {
    assert.deepEqual(normalizeImages(null), []);
    assert.deepEqual(normalizeImages(undefined), []);
    assert.deepEqual(normalizeImages([]), []);
  });

  it("drops image records that have no src", () => {
    assert.deepEqual(
      normalizeImages([{ id: 1, alt: null, width: 0, height: 0 }]),
      [],
    );
  });
});

describe("normalizeProduct", () => {
  it("normalizes the single-product feed shape used by label products", () => {
    const normalized = normalizeProduct({
      id: 9,
      title: "Labels - Direct Thermal",
      handle: "labels-direct-thermal-2-x-4-blank-white",
      product_type: "Labels",
      vendor: "Uncut Packaging",
      tags: "Labels",
      body_html: "<p>Case</p>",
      image: null,
      images: [],
      options: [{ name: "Title", position: 1, values: ["Default Title"] }],
      variants: [
        {
          id: 3,
          title: "Default Title",
          price: "81.50",
          sku: "UC-2X4-1RCR",
          option1: "Default Title",
          option2: null,
          option3: null,
        },
      ],
    });

    assert.ok(normalized);
    assert.deepEqual(normalized?.tags, ["Labels"]);
    assert.deepEqual(normalized?.images, []);
    assert.equal(normalized?.variants[0]?.available, true);
  });
});

describe("productMatchesCollection", () => {
  it("sends label, tape, and ribbon products to those collections", () => {
    assert.equal(
      productMatchesCollection(
        "labels",
        product({ product_type: "Labels", tags: "Labels" }),
      ),
      true,
    );
    assert.equal(
      productMatchesCollection("tape", product({ product_type: "Tape" })),
      true,
    );
    assert.equal(
      productMatchesCollection(
        "tape",
        product({ product_type: "Stretch Film" }),
      ),
      true,
    );
    assert.equal(
      productMatchesCollection(
        "ribbon",
        product({ product_type: "TTR Ribbon" }),
      ),
      true,
    );
    assert.equal(
      productMatchesCollection(
        "ribbon",
        product({ product_type: "Labels", tags: "Labels" }),
      ),
      false,
    );
    assert.equal(
      productMatchesCollection(
        "ribbon",
        product({ product_type: "", handle: "near-edge-wax-resin" }),
      ),
      true,
    );
  });

  it("splits stretch film, carton tape, PPE, and janitorial listings", () => {
    assert.equal(
      productMatchesCollection(
        "stretch-shrink-film",
        product({
          product_type: "Stretch Film",
          handle: "stretch-film-cast-machine",
        }),
      ),
      true,
    );
    assert.equal(
      productMatchesCollection(
        "machine-hand-tape",
        product({ product_type: "Tape", handle: "tape-hot-melt" }),
      ),
      true,
    );
    assert.equal(
      productMatchesCollection(
        "machine-hand-tape",
        product({
          product_type: "Stretch Film",
          handle: "stretch-film-cast-machine",
        }),
      ),
      false,
    );
    assert.equal(
      productMatchesCollection(
        "machine-hand-tape",
        product({ product_type: "Tape", title: "Tape - Electrical" }),
      ),
      false,
    );
    assert.equal(
      productMatchesCollection(
        "ppe",
        product({ product_type: "Nitrile Gloves" }),
      ),
      true,
    );
    assert.equal(
      productMatchesCollection(
        "ppe",
        product({ product_type: "Tape", handle: "tape-hot-melt" }),
      ),
      false,
    );
    assert.equal(
      productMatchesCollection(
        "janitorial-supplies",
        product({
          handle: "vinyl-blue-general-purpose-powder-free-gloves",
          product_type: "Vinyl",
        }),
      ),
      true,
    );
    assert.equal(
      productMatchesCollection(
        "janitorial-supplies",
        product({ product_type: "Nitrile Gloves", handle: "nitrile-gloves" }),
      ),
      false,
    );
    assert.equal(
      productMatchesCollection(
        "paper-products",
        product({
          product_type: "Tape",
          title: "Tape - Water Activated Paper",
          handle: "tape-water-activated-paper",
        }),
      ),
      false,
    );
  });
});

describe("classifyShopifyStatus", () => {
  it("treats only HTTP 404 as missing", () => {
    assert.equal(classifyShopifyStatus(200), "ok");
    assert.equal(classifyShopifyStatus(404), "missing");
  });

  it("treats rate limits and server errors as unavailable", () => {
    for (const status of [408, 429, 500, 502, 503, 504]) {
      assert.equal(
        classifyShopifyStatus(status),
        "unavailable",
        String(status),
      );
    }
  });
});

describe("isValidProductHandle", () => {
  it("accepts catalog handles and rejects path tricks", () => {
    assert.equal(
      isValidProductHandle("labels-direct-thermal-2-x-4-blank-white"),
      true,
    );
    assert.equal(isValidProductHandle("../etc"), false);
    assert.equal(isValidProductHandle("Has Space"), false);
  });
});
