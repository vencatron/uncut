import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  contactEmailText,
  contactToAddress,
  missingContactEnv,
  parseContactSubmission,
} from "./contact-message.ts";

describe("contact delivery config", () => {
  it("sends to sales@ unless CONTACT_TO_EMAIL is set", () => {
    assert.equal(
      contactToAddress({} as NodeJS.ProcessEnv),
      "sales@uncutpackaging.com",
    );
    assert.equal(
      contactToAddress({
        CONTACT_TO_EMAIL: " owner@example.com ",
      } as NodeJS.ProcessEnv),
      "owner@example.com",
    );
  });

  it("names the env var that is still missing", () => {
    assert.equal(missingContactEnv({} as NodeJS.ProcessEnv), "RESEND_API_KEY");
    assert.equal(
      missingContactEnv({ RESEND_API_KEY: "re_test" } as NodeJS.ProcessEnv),
      "CONTACT_FROM_EMAIL",
    );
    assert.equal(
      missingContactEnv({
        RESEND_API_KEY: "re_test",
        CONTACT_FROM_EMAIL: "sales@uncutpackaging.com",
      } as NodeJS.ProcessEnv),
      null,
    );
  });
});

describe("parseContactSubmission", () => {
  it("accepts the labeled website test", () => {
    const parsed = parseContactSubmission({
      name: "Website test",
      email: "sales@uncutpackaging.com",
      message: "Automated contact form test, please ignore",
    });

    assert.equal(parsed.ok, true);
    if (!parsed.ok) return;
    assert.equal(parsed.value.company, "");
    assert.match(contactEmailText(parsed.value), /Website test/);
    assert.match(contactEmailText(parsed.value), /please ignore/);
  });

  it("rejects a missing message", () => {
    const parsed = parseContactSubmission({
      name: "Website test",
      email: "sales@uncutpackaging.com",
      message: "  ",
    });

    assert.equal(parsed.ok, false);
  });
});
