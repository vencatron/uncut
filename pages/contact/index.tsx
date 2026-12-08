import type { FormEvent } from "react";

import { Button } from "@heroui/button";
import { Chip } from "@heroui/chip";
import { Link } from "@heroui/link";

import { title, subtitle } from "@/components/primitives";
import { siteConfig } from "@/config/site";
import DefaultLayout from "@/layouts/default";
import { breadcrumbJsonLd } from "@/lib/seo";

const fieldClass =
  "w-full border border-divider bg-background px-3 py-3 text-sm text-foreground outline-none focus:border-primary";

export default function ContactPage() {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const company = String(data.get("company") || "").trim();
    const message = String(data.get("message") || "").trim();
    const subject = `Quote request from ${name || "the website"}`;
    const body = [
      `Name: ${name}`,
      `Email: ${email}`,
      company ? `Company: ${company}` : "",
      "",
      message,
    ]
      .filter((line) => line !== "")
      .join("\n");

    window.location.href = `mailto:${siteConfig.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  return (
    <DefaultLayout
      canonicalPath="/contact"
      description={`Contact Uncut Packaging at ${siteConfig.addressLine} or ${siteConfig.email} for quotes on shrink wrap, machine and hand tape, labels, PPE, janitorial supplies, and thermal transfer overprint ribbons.`}
      jsonLd={breadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: "Contact", path: "/contact" },
      ])}
      title="Contact"
    >
      <div aria-hidden className="fixed inset-0 -z-20 bg-[#FAFAF9]" />
      <div aria-hidden className="fixed inset-0 -z-10 pointer-events-none">
        <div className="absolute -top-32 -right-32 h-[500px] w-[500px] rounded-full bg-zinc-300 opacity-20 blur-[140px]" />
      </div>

      <section className="py-12 md:py-16">
        <Chip
          className="text-xs font-semibold uppercase tracking-widest mb-4"
          color="primary"
          radius="none"
          variant="bordered"
        >
          Contact
        </Chip>
        <div className="max-w-3xl">
          <h1 className={title({ size: "lg", fullWidth: true })}>
            <span className={title({ size: "lg" })}>Request a </span>
            <span className={title({ color: "steel", size: "lg" })}>
              quote.
            </span>
          </h1>
          <p className={subtitle({ class: "mt-5" })}>
            Tell us what your operation needs. We supply shrink wrap, machine
            and hand tape, labels, PPE, janitorial supplies, and thermal
            transfer overprint ribbons to food and beverage companies.
          </p>
        </div>
      </section>

      <section className="border-t border-divider py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-12">
          <div className="md:col-span-2 flex flex-col gap-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-default-400 mb-2">
                Address
              </p>
              <p className="text-sm text-foreground leading-relaxed">
                {siteConfig.address.street}
                <br />
                {siteConfig.address.city}, {siteConfig.address.region}{" "}
                {siteConfig.address.postalCode}
              </p>
              <p className="text-sm text-default-500 mt-2">
                {siteConfig.addressLine}
              </p>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-default-400 mb-2">
                Email
              </p>
              <Link
                className="text-sm font-semibold text-primary"
                href={siteConfig.links.email}
              >
                {siteConfig.email}
              </Link>
            </div>
            <p className="text-sm text-default-500 leading-relaxed">
              Established in {siteConfig.foundingYear}. A real person reads
              every note sent to {siteConfig.email}.
            </p>
          </div>

          <form
            className="md:col-span-3 flex flex-col gap-4"
            onSubmit={handleSubmit}
          >
            <div>
              <label
                className="block text-xs font-bold uppercase tracking-widest text-default-400 mb-2"
                htmlFor="name"
              >
                Name
              </label>
              <input
                required
                autoComplete="name"
                className={fieldClass}
                id="name"
                name="name"
                type="text"
              />
            </div>
            <div>
              <label
                className="block text-xs font-bold uppercase tracking-widest text-default-400 mb-2"
                htmlFor="email"
              >
                Email
              </label>
              <input
                required
                autoComplete="email"
                className={fieldClass}
                id="email"
                name="email"
                type="email"
              />
            </div>
            <div>
              <label
                className="block text-xs font-bold uppercase tracking-widest text-default-400 mb-2"
                htmlFor="company"
              >
                Company
              </label>
              <input
                autoComplete="organization"
                className={fieldClass}
                id="company"
                name="company"
                type="text"
              />
            </div>
            <div>
              <label
                className="block text-xs font-bold uppercase tracking-widest text-default-400 mb-2"
                htmlFor="message"
              >
                How can we help?
              </label>
              <textarea
                required
                className={`${fieldClass} min-h-32`}
                id="message"
                name="message"
              />
            </div>
            <Button
              className="font-semibold uppercase tracking-wider"
              color="primary"
              radius="none"
              size="lg"
              type="submit"
            >
              Email sales
            </Button>
            <p className="text-xs text-default-400">
              Opens your email app addressed to {siteConfig.email}.
            </p>
          </form>
        </div>
      </section>
    </DefaultLayout>
  );
}
