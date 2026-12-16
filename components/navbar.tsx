import {
  Navbar as HeroUINavbar,
  NavbarContent,
  NavbarMenu,
  NavbarMenuToggle,
  NavbarBrand,
  NavbarItem,
  NavbarMenuItem,
} from "@heroui/navbar";
import { Button } from "@heroui/button";
import { Link } from "@heroui/link";
import { link as linkStyles } from "@heroui/theme";
import NextLink from "next/link";
import Image from "next/image";
import clsx from "clsx";

import { BUYER_CATEGORIES, categoryPath } from "@/config/categories";
import { siteConfig } from "@/config/site";
import { ThemeSwitch } from "@/components/theme-switch";
import { getSalesPhone } from "@/lib/sales-phone";

export const Navbar = () => {
  const phone = getSalesPhone();

  return (
    <HeroUINavbar
      className="bg-background/80 backdrop-blur-md border-b border-divider"
      maxWidth="xl"
      position="sticky"
    >
      <NavbarContent className="basis-1/5 sm:basis-full" justify="start">
        <NavbarBrand className="gap-3 max-w-fit">
          <NextLink className="flex justify-start items-center" href="/">
            <Image
              priority
              alt="Uncut Packaging"
              className="h-12 w-auto object-contain sm:h-16 dark:invert"
              height={64}
              src="/UncutLogo_776x.webp"
              width={160}
            />
          </NextLink>
        </NavbarBrand>
        <div className="hidden lg:flex gap-6 justify-start ml-4">
          {siteConfig.navItems.map((item) => (
            <NavbarItem key={item.href}>
              <NextLink
                className={clsx(
                  linkStyles({ color: "foreground" }),
                  "data-[active=true]:text-primary data-[active=true]:font-medium text-sm font-medium tracking-wide uppercase hover:text-primary transition-colors",
                )}
                color="foreground"
                href={item.href}
              >
                {item.label}
              </NextLink>
            </NavbarItem>
          ))}
          <NavbarItem>
            <details className="relative">
              <summary className="cursor-pointer list-none text-sm font-medium uppercase tracking-wide marker:content-none hover:text-primary [&::-webkit-details-marker]:hidden">
                Supplies
              </summary>
              <ul className="absolute left-0 z-50 mt-3 w-80 border border-divider bg-background p-2 shadow-md">
                {BUYER_CATEGORIES.map((category) => (
                  <li key={category.handle}>
                    <NextLink
                      className="block px-3 py-2 text-sm font-medium hover:text-primary"
                      href={categoryPath(category.handle)}
                    >
                      {category.label}
                    </NextLink>
                  </li>
                ))}
              </ul>
            </details>
          </NavbarItem>
        </div>
      </NavbarContent>

      <NavbarContent
        className="hidden lg:flex basis-1/5 sm:basis-full"
        justify="end"
      >
        <NavbarItem className="hidden lg:flex gap-4 items-center">
          <ThemeSwitch />
          <Button
            as={Link}
            className="text-sm font-semibold tracking-wide"
            href={phone.href}
            radius="none"
            variant="bordered"
          >
            {phone.display}
          </Button>
          <Link
            className="text-sm font-semibold uppercase tracking-wide"
            href={siteConfig.links.email}
          >
            Email sales
          </Link>
          <Button
            as={Link}
            className="text-sm font-semibold tracking-wide uppercase"
            color="primary"
            href={siteConfig.links.contact}
            radius="none"
            variant="solid"
          >
            Talk to a rep
          </Button>
        </NavbarItem>
      </NavbarContent>

      <NavbarContent className="lg:hidden basis-1 pl-4" justify="end">
        <NavbarItem className="hidden sm:flex">
          <ThemeSwitch />
        </NavbarItem>
        <NavbarItem className="sm:hidden">
          <Link
            className="whitespace-nowrap text-xs font-semibold"
            href={phone.href}
          >
            {phone.display}
          </Link>
        </NavbarItem>
        <NavbarItem className="hidden sm:flex">
          <Button
            as={Link}
            className="min-h-11 px-3 text-xs font-semibold uppercase tracking-wide"
            color="primary"
            href={siteConfig.links.contact}
            radius="none"
            size="sm"
          >
            Talk to a rep
          </Button>
        </NavbarItem>
        <NavbarMenuToggle className="w-11 h-11" />
      </NavbarContent>

      <NavbarMenu className="bg-background/95 backdrop-blur-md pt-4 pb-8">
        <div className="flex flex-col gap-1 mt-2">
          {siteConfig.navMenuItems.map((item) => (
            <NavbarMenuItem key={item.href}>
              <Link
                className="w-full py-4 px-2 font-semibold tracking-wide uppercase text-base border-b border-divider"
                color={item.href.startsWith("http") ? "primary" : "foreground"}
                href={item.href}
                size="lg"
              >
                {item.label}
              </Link>
            </NavbarMenuItem>
          ))}
          <NavbarMenuItem>
            <p className="px-2 pt-4 pb-2 text-xs font-bold uppercase tracking-widest text-default-400">
              Supplies
            </p>
          </NavbarMenuItem>
          {BUYER_CATEGORIES.map((category) => (
            <NavbarMenuItem key={category.handle}>
              <Link
                className="w-full py-3 px-2 text-sm font-semibold border-b border-divider"
                color="foreground"
                href={categoryPath(category.handle)}
                size="lg"
              >
                {category.label}
              </Link>
            </NavbarMenuItem>
          ))}
          <NavbarMenuItem>
            <Link
              className="w-full py-4 px-2 font-semibold tracking-wide uppercase text-base border-b border-divider"
              href={siteConfig.links.email}
              size="lg"
            >
              Email sales
            </Link>
          </NavbarMenuItem>
          <NavbarMenuItem>
            <Link
              className="w-full py-4 px-2 font-semibold tracking-wide text-base border-b border-divider"
              href={phone.href}
              size="lg"
            >
              {phone.display}
            </Link>
          </NavbarMenuItem>
        </div>
        <div className="mt-6 px-2">
          <Button
            as={Link}
            className="w-full font-semibold tracking-wide uppercase text-base"
            color="primary"
            href={siteConfig.links.contact}
            radius="none"
            size="lg"
            variant="solid"
          >
            Talk to a rep
          </Button>
        </div>
      </NavbarMenu>
    </HeroUINavbar>
  );
};
