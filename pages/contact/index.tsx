import { Chip } from "@heroui/chip";
import { Link } from "@heroui/link";

import { QuoteForm } from "@/components/QuoteForm";
import { title, subtitle } from "@/components/primitives";
import { siteConfig } from "@/config/site";
import DefaultLayout from "@/layouts/default";
import { breadcrumbJsonLd } from "@/lib/seo";
import { getSalesPhone } from "@/lib/sales-phone";

export default function ContactPage() {
  const phone = getSalesPhone();

  return (
    <DefaultLayout
      canonicalPath="/contact"
      description={siteConfig.contactDescription}
      jsonLd={breadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: "Contact", path: "/contact" },
      ])}
      title={siteConfig.contactTitle}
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
                Mailing address
              </p>
              <p className="text-sm text-foreground leading-relaxed">
                {siteConfig.address.street}
                <br />
                {siteConfig.address.city}, {siteConfig.address.region}{" "}
                {siteConfig.address.postalCode}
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
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-default-400 mb-2">
                Phone
              </p>
              <Link
                className="text-sm font-semibold text-primary"
                href={phone.href}
              >
                {phone.display}
              </Link>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-default-400 mb-2">
                Hours
              </p>
              <p className="text-sm text-foreground leading-relaxed">
                {siteConfig.openingHours.display}
              </p>
            </div>
            <p className="text-sm text-default-500 leading-relaxed">
              {siteConfig.serviceNote} Established in {siteConfig.foundingYear}.
              A real person reads every note.
            </p>
          </div>

          <div className="md:col-span-3">
            <QuoteForm idPrefix="contact" />
          </div>
        </div>
      </section>
    </DefaultLayout>
  );
}
