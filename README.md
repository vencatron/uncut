# Uncut Packaging

Marketing site for [Uncut Packaging](https://www.uncutpackaging.com). Uncut Packaging sells consumables to large food and beverage companies: shrink wrap, machine and hand tape, labels, PPE, janitorial supplies, and thermal transfer overprint ribbons. Established in 2021 and based in La Verne, CA. Mailing address: 3355 North White Avenue, La Verne, CA 91750. That address is a post office box, not a storefront.

## Overview

This site showcases products from the Uncut Packaging Shopify store with a custom-designed frontend. Product data is fetched directly from the Shopify API and cached via ISR. Quote requests open an email to sales@uncutpackaging.com. There is no server-side mail transport.

## Tech Stack

- [Next.js 15](https://nextjs.org/) (Pages Router)
- [HeroUI v2](https://heroui.com) (component library)
- [Tailwind CSS v4](https://tailwindcss.com)
- [TypeScript](https://www.typescriptlang.org)
- [Framer Motion](https://www.framer.com/motion)

## Development

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Run linter
npm run lint

# Typecheck
npm run typecheck
```

## Project Structure

```
├── components/     # Reusable UI components
├── config/         # Site configuration and fonts
├── layouts/        # Page layout wrappers
├── lib/            # Data fetching and utilities
├── pages/          # Next.js pages
├── public/         # Static assets
├── styles/         # Global CSS
└── types/          # TypeScript types
```

## Data Source

Product data is fetched from the Shopify JSON API at `uncutpackaging.com`:
- Collections: aprons-gowns-coats, foot-protection, gloves, head-eye, tape, ribbon, labels
- Pages are regenerated every hour (ISR with 3600s revalidate)

## Brand photos

Shipped files in `public/brand/` are general stock scenes (warehouse aisle, pallet racks, a warehouse team, and a delivery van). They are used for the home hero, the home trust row, the About hero, and the About warehouse gallery. Sources and the Pexels license are in `CREDITS.md`. The pages do not present these as photos of an Uncut Packaging location.

Replace a file with an Uncut photo of the same name and redeploy. If a listed file is missing, that slot falls back to the previous visual (home video, or no picture). Filenames and alt text live in `config/brand.ts`.

| Slot | File |
| --- | --- |
| Home hero | `home-hero.webp` |
| About hero | `team.webp` |
| Home trust row | `team.webp`, `pallets.webp`, `delivery.webp` |
| About warehouse | `warehouse.webp`, `home-hero.webp`, `pallets.webp`, `team.webp`, `delivery.webp` |

## Sales phone

The default number is `(909) 407-2028` (`tel:+19094072028`) in `config/site.ts`. It is shown in the header, footer, contact page, and sticky mobile bar, and as `telephone` on the LocalBusiness JSON-LD. Set `NEXT_PUBLIC_SALES_PHONE` to override the display string. The variable is inlined at build time, so a change needs a new deploy. See `.env.example`.

## Testimonials and customer logos

`config/testimonials.ts` ships with empty arrays. Add a quote only with the person's name, and a logo only as a file under `public/` (for example `public/brand/logos/customer.webp`) plus the company name used as alt text. The testimonials block renders nothing until that data is supplied. Do not add placeholder names, quotes, or logos.

## License

MIT
