import { Link } from "@heroui/link";
import { Divider } from "@heroui/divider";

import { Head } from "./head";

import { Navbar } from "@/components/navbar";
import { TalkToRep } from "@/components/TalkToRep";
import { TrustStrip } from "@/components/TrustStrip";
import { BUYER_CATEGORIES, categoryPath } from "@/config/categories";
import { siteConfig } from "@/config/site";
import { organizationJsonLd } from "@/lib/seo";
import { getSalesPhone } from "@/lib/sales-phone";

interface DefaultLayoutProps {
  children: React.ReactNode;
  title?: string;
  description?: string;
  canonicalPath?: string;
  image?: string;
  ogType?: "website" | "product";
  jsonLd?: unknown;
}

export default function DefaultLayout({
  children,
  title,
  description,
  canonicalPath,
  image,
  ogType,
  jsonLd,
}: DefaultLayoutProps) {
  const structuredData = [organizationJsonLd()].concat(
    jsonLd == null ? [] : Array.isArray(jsonLd) ? jsonLd : [jsonLd],
  );

  const phone = getSalesPhone();

  return (
    <div className="relative flex flex-col min-h-screen pb-24 lg:pb-0">
      <Head
        canonicalPath={canonicalPath}
        description={description}
        image={image}
        jsonLd={structuredData}
        ogType={ogType}
        title={title}
      />
      <Navbar />
      <main className="container mx-auto max-w-7xl px-4 sm:px-6 flex-grow pt-8 sm:pt-12">
        {children}
      </main>
      <footer className="w-full mt-20 border-t border-divider bg-background/90 backdrop-blur-sm">
        <div className="container mx-auto max-w-7xl px-6 py-12">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <p className="font-bold tracking-widest uppercase text-foreground mb-2">
                Uncut Packaging
              </p>
              <p className="text-default-500 text-sm max-w-sm">
                Stretch film, machine and hand tape, labels, PPE, janitorial
                supplies, paper products, and thermal transfer overprint ribbons
                for food and beverage companies.
              </p>
              <p className="text-default-500 text-sm mt-3 max-w-sm">
                Mailing address: {siteConfig.addressLine}
              </p>
              <p className="text-default-500 text-sm mt-2 max-w-sm">
                {siteConfig.openingHours.display}. {siteConfig.serviceNote}
              </p>
              <div className="mt-4 max-w-sm">
                <TrustStrip variant="compact" />
              </div>
            </div>
            <nav aria-label="Supplies">
              <p className="font-semibold text-sm uppercase tracking-wider text-default-400 mb-4">
                Supplies
              </p>
              <div className="flex flex-col gap-2">
                {BUYER_CATEGORIES.map((category) => (
                  <Link
                    key={category.handle}
                    className="text-sm text-default-500 hover:text-primary transition-colors"
                    href={categoryPath(category.handle)}
                  >
                    {category.label}
                  </Link>
                ))}
              </div>
            </nav>
            <nav aria-label="Footer">
              <p className="font-semibold text-sm uppercase tracking-wider text-default-400 mb-4">
                Navigation
              </p>
              <div className="flex flex-col gap-2">
                {siteConfig.navItems.map((item) => (
                  <Link
                    key={item.href}
                    className="text-sm text-default-500 hover:text-primary transition-colors"
                    href={item.href}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </nav>
            <div>
              <p className="font-semibold text-sm uppercase tracking-wider text-default-400 mb-4">
                Contact
              </p>
              <div className="flex flex-col gap-2">
                <Link
                  className="text-sm text-default-500 hover:text-primary transition-colors"
                  href={siteConfig.links.contact}
                >
                  Talk to a rep
                </Link>
                <Link
                  className="text-sm text-default-500 hover:text-primary transition-colors"
                  href={siteConfig.links.email}
                >
                  {siteConfig.email}
                </Link>
                <Link
                  className="text-sm text-default-500 hover:text-primary transition-colors"
                  href={phone.href}
                >
                  {phone.display}
                </Link>
                <Link
                  className="text-sm text-default-500 hover:text-primary transition-colors"
                  href={siteConfig.links.store}
                >
                  Shop Online
                </Link>
              </div>
            </div>
          </div>
          <Divider className="my-8" />
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            <p className="text-default-400 text-xs">
              © {new Date().getFullYear()} Uncut Packaging. All rights
              reserved.
            </p>
          </div>
        </div>
      </footer>
      <TalkToRep />
    </div>
  );
}
