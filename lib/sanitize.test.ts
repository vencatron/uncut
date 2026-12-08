import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { sanitizeHtml } from "./sanitize.ts";

describe("sanitizeHtml", () => {
  it("keeps product description markup", () => {
    const clean = sanitizeHtml(
      "<p>Case of <strong>labels</strong>.</p><ul><li>3&quot; core</li></ul>",
    );

    assert.match(clean, /<p>Case of <strong>labels<\/strong>\.<\/p>/);
    assert.match(clean, /<li>3" core<\/li>/);
  });

  it("strips scripts and event handlers", () => {
    const clean = sanitizeHtml(
      '<p>Ok</p><script>alert(1)</script><img src="https://cdn.shopify.com/x.jpg" onerror="alert(1)">',
    );

    assert.equal(clean.includes("script"), false);
    assert.equal(clean.includes("onerror"), false);
    assert.equal(clean.includes("alert"), false);
    assert.match(clean, /<img/);
  });

  it("forces safe link attributes", () => {
    const clean = sanitizeHtml('<a href="https://example.com">Quote</a>');

    assert.match(clean, /target="_blank"/);
    assert.match(clean, /rel="noopener noreferrer"/);
    assert.match(clean, /href="https:\/\/example\.com"/);
  });
});
