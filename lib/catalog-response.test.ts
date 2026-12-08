import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  classifyShopifyStatus,
  isValidProductHandle,
} from "./catalog-response.ts";

describe("classifyShopifyStatus", () => {
  it("treats only HTTP 404 as a missing product", () => {
    assert.equal(classifyShopifyStatus(200), "ok");
    assert.equal(classifyShopifyStatus(404), "missing");
  });

  it("treats timeouts' stand-ins (429, 5xx, auth) as unavailable, not missing", () => {
    for (const status of [401, 403, 408, 429, 430, 500, 502, 503, 504]) {
      assert.equal(
        classifyShopifyStatus(status),
        "unavailable",
        String(status),
      );
    }
  });
});

describe("isValidProductHandle", () => {
  it("accepts real catalog handles", () => {
    for (const handle of [
      "nitrile-gloves-black-powder-free-exam-5-5-mil",
      "latex-white-4-5-mil-gloves",
      "latex-industrial-grade-white-4-5-mil-gloves",
      "gloves-vinyl-clear-medical",
    ]) {
      assert.equal(isValidProductHandle(handle), true, handle);
    }
  });

  it("rejects path tricks and empty values without calling Shopify", () => {
    for (const handle of [
      "",
      ".",
      "..",
      "../etc",
      "a/b",
      "has space",
      "Upper",
      "a.b",
    ]) {
      assert.equal(isValidProductHandle(handle), false, handle);
    }
  });
});
