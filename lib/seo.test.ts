import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { siteConfig } from "../config/site.ts";

import {
  DESCRIPTION_MAX,
  TITLE_MAX,
  formatDocumentTitle,
  formatMetaDescription,
  organizationJsonLdFrom,
  shownOfferPrice,
} from "./seo-text.ts";

function organization() {
  return organizationJsonLdFrom({
    name: siteConfig.name,
    url: siteConfig.url,
    email: siteConfig.email,
    telephone: "+19094072028",
    foundingDate: siteConfig.foundingYear,
    logo: `${siteConfig.url}${siteConfig.ogImage}`,
    description: `${siteConfig.description} ${siteConfig.serviceNote}`,
    areaServed: "Southern California",
    openingHours: siteConfig.openingHours,
    address: siteConfig.address,
  });
}

describe("formatDocumentTitle", () => {
  it("builds a home title in the 50–60 character range", () => {
    const title = formatDocumentTitle(siteConfig.homeTitle, siteConfig.name);

    assert.ok(title.length >= 50, title);
    assert.ok(title.length <= 60, `${title.length} ${title}`);
    assert.match(title, /Packaging/);
    assert.match(title, /Janitorial/);
    assert.match(title, /La Verne/);
    assert.match(title, /Uncut Packaging/);
  });

  it("keeps other titles at or under 65 characters", () => {
    for (const title of [
      siteConfig.aboutTitle,
      siteConfig.contactTitle,
      siteConfig.productsTitle,
      siteConfig.industriesTitle,
      "Thermal Transfer Overprint Ribbons",
    ]) {
      const formatted = formatDocumentTitle(title, siteConfig.name);

      assert.ok(formatted.length <= TITLE_MAX, formatted);
    }
  });

  it("drops the site-name suffix before it truncates a long product name", () => {
    const product = "Labels - Direct Thermal - 4 x 6 - Perforated White Roll";
    const formatted = formatDocumentTitle(product, siteConfig.name);

    assert.ok(formatted.length <= TITLE_MAX, formatted);
    assert.equal(formatted.includes("|"), false);
  });

  it("truncates a title that is still too long on its own", () => {
    const formatted = formatDocumentTitle("Word ".repeat(30), siteConfig.name);

    assert.ok(formatted.length <= TITLE_MAX, formatted);
  });
});

describe("formatMetaDescription", () => {
  it("keeps authored descriptions within 160 characters", () => {
    for (const description of [
      siteConfig.description,
      siteConfig.aboutDescription,
      siteConfig.contactDescription,
      siteConfig.productsDescription,
      siteConfig.industriesDescription,
    ]) {
      assert.ok(description.length <= DESCRIPTION_MAX, description);
      assert.equal(
        formatMetaDescription(description, siteConfig.description),
        description,
      );
    }
  });

  it("trims an over-long description on a word boundary", () => {
    const formatted = formatMetaDescription(
      `${"sentence ".repeat(40)}`,
      siteConfig.description,
    );

    assert.ok(formatted.length <= DESCRIPTION_MAX);
    assert.equal(formatted.endsWith(" "), false);
  });
});

describe("organizationJsonLdFrom", () => {
  it("matches the La Verne business facts", () => {
    const data = organization();
    const hours = data.openingHoursSpecification;

    assert.equal(data.name, "Uncut Packaging");
    assert.equal(data.telephone, "+19094072028");
    assert.equal(data.foundingDate, "2021");
    assert.equal(data.address.streetAddress, "3355 North White Avenue");
    assert.equal(data.address.addressLocality, "La Verne");
    assert.equal(data.address.addressRegion, "CA");
    assert.equal(data.address.postalCode, "91750");
    assert.equal(data.areaServed, "Southern California");
    assert.equal(hours.opens, "07:00");
    assert.equal(hours.closes, "18:00");
    assert.deepEqual(hours.dayOfWeek, [
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
    ]);
    assert.match(data.description, /Delivery only/);
    assert.equal(JSON.stringify(data).includes("Claremont"), false);
    assert.equal(JSON.stringify(data).includes("Pomona"), false);
  });
});

describe("shownOfferPrice", () => {
  it("includes a price the product page would show", () => {
    assert.equal(shownOfferPrice([{ price: "12.5" }]), "12.50");
  });

  it("omits a price when the page would say contact for pricing", () => {
    assert.equal(
      shownOfferPrice([{ price: "0.00" }, { price: "4.00", available: false }]),
      null,
    );
  });

  it("uses the first available variant, which is the price on the page", () => {
    assert.equal(
      shownOfferPrice([
        { price: "3.00", available: false },
        { price: "9.00" },
        { price: "4.00" },
      ]),
      "9.00",
    );
  });
});
