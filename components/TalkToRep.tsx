import { Button } from "@heroui/button";
import { Link } from "@heroui/link";

import { siteConfig } from "@/config/site";
import { getSalesPhone } from "@/lib/sales-phone";

export function TalkToRep() {
  const phone = getSalesPhone();

  return (
    <div
      aria-label="Talk to sales"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-divider bg-background/95 backdrop-blur-md lg:hidden pb-[env(safe-area-inset-bottom)]"
      role="region"
    >
      <div className="flex gap-2 p-3">
        <Button
          as={Link}
          className="min-h-11 flex-1 text-xs font-semibold uppercase tracking-wider"
          color="primary"
          href={siteConfig.links.contact}
          radius="none"
        >
          Talk to a rep
        </Button>
        <Button
          aria-label={`Call ${phone.display}`}
          as={Link}
          className="min-h-11 flex-[1.3] px-2 text-[11px] font-semibold tracking-wide sm:text-xs"
          href={phone.href}
          radius="none"
          variant="bordered"
        >
          {phone.display}
        </Button>
        <Button
          as={Link}
          className="min-h-11 flex-1 text-xs font-semibold uppercase tracking-wider"
          href={siteConfig.links.email}
          radius="none"
          variant="bordered"
        >
          Email
        </Button>
      </div>
    </div>
  );
}
