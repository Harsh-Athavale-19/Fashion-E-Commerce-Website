# CLAUDE.md: Fashion Website

Men's and women's clothing e-commerce store for an **India-only** shop based in Bandra, Mumbai.
Full flow works: browse, wishlist, cart, checkout (Stripe card or Cash on Delivery), orders, admin panel.
The database currently holds **dummy/test data** only.

> The owner writes in Hinglish (Hindi in Roman script). Reply in the same style, keep it simple and practical.

## Stack
- **Next.js 16** (App Router, Turbopack) + **React 19.2**, TypeScript 6
- **Tailwind CSS v4**: no `tailwind.config`; all design tokens live in `src/app/globals.css` (`@theme`)
- **Prisma 7** + PostgreSQL on **Neon** (`@prisma/adapter-neon`). Client is generated into `src/generated/prisma` (committed)
- **Better Auth** (email + password, Google). **Stripe** Checkout + webhook. **Cloudinary** for product images
- **Zustand** (cart, wishlist, search), **react-hook-form + zod**, **react-hot-toast**, **react-icons**
- Package manager: **pnpm**

## Commands
```bash
pnpm dev                          # http://localhost:3000
pnpm lint
pnpm exec tsc --noEmit            # no "typecheck" script exists; run this before finishing a task
pnpm build                        # runs `prisma generate && next build` (needs internet for Google Fonts)
pnpm prisma generate              # REQUIRED after any change to prisma/schema.prisma
pnpm prisma db push               # apply schema to the DB (no migrations folder is used)
pnpm exec stripe listen --forward-to localhost:3000/api/stripe/webhook   # needed locally for card orders
```
`prisma7.config.ts` is the Prisma config (not the default name `prisma.config.ts`), so pass `--config prisma7.config.ts` to Prisma CLI commands if they are not picked up.
One-off SQL helpers in the repo root (`convert-stock-to-variants.sql`, `migrate-step3-gst.sql`, `backfill-order-snapshots.sql`) were already used; do not re-run unless asked. `changes.patch` is history only.

## Environment (`.env`, never commit, never print values)
`DATABASE_URL` (pooled), `DIRECT_URL` (Prisma CLI), `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `NEXT_PUBLIC_APP_URL`,
`GOOGLE_CLIENT_ID/SECRET`, `CLOUDINARY_CLOUD_NAME/API_KEY/API_SECRET`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`.
Do not edit or echo `.env`. Do not include it in zips shared outside the machine.

## Folder map (`src/`)
| Path | What lives there |
|---|---|
| `app/` | Routes. `(auth)` = signin/signup, `(protected)` = account, checkout (needs login), `admin/` (ADMIN role), `api/` (auth, products, stripe webhook) |
| `components/home` | Home sections: HeroSlider, ShopByCategory/CategoryRow, ScrollRow (category row + desktop arrows), GenderBanners, PromoBanner, BestSellers, LatestCollections, Lookbook, TrustStrip, Newsletter, Footer |
| `components/navbar` | Navbar (mega menu), CartCount, WishlistCount |
| `components/layouts` | `FrontendLayout` (announcement bar + navbar + footer; `bleed` prop = full-width sections), AdminLayout, PageHero, LegalPage, AnnouncementBar |
| `components/products`, `shop`, `wishlist`, `checkout`, `admin`, `ui` | Feature components and small UI primitives (Button, ButtonLink, Input, Select, BreadCrumb, SectionHeader, Pagination...) |
| `lib/` | Pure logic: `catalog.ts`, `product-options.ts`, `pricing.ts`, `gst.ts`, `shipping.ts`, `india.ts`, `order-status.ts`, `shop-params.ts`, `validations/*`, `store-info.ts` |
| `server-actions/` | DB reads/writes grouped by `product`, `order`, `user`, `auth`, `admin` |
| `store/` | Zustand stores + hydration hooks |
| `generated/prisma` | Prisma client output. **Do not hand-edit** (regenerate instead) |

## Storefront routes
`/` home, `/men`, `/women`, `/shop` (filters, sort, search, 12 per page), `/products/[id]`, `/wishlist`, `/cart`, `/checkout`, `/checkout/success`,
`/account`, `/account/edit`, `/account/orders[/id]`, `/about`, `/contact`, `/faq`, `/returns`, `/terms`, `/privacy-policy`, `/cookies`, `/signin`, `/signup`.
Admin: `/admin`, `/admin/products` (+ add, edit, stock), `/admin/orders`.
**Admin demo (public, no login, no DB):** `/admin-demo/*` reuses the same admin views/forms with sample data from `lib/demo-data.ts`. `AdminModeProvider` (`components/admin/AdminMode.tsx`) sets `demo` + `base`; in demo mode every save/delete/stock button only shows a toast. Page bodies live in `components/admin/views/*` and are shared by `/admin` and `/admin-demo`; keep `base` for links (never hard-code `/admin/...` inside shared components).

## Domain rules (important, easy to break)
- **Catalog:** categories are only `MEN` and `WOMEN`. Valid product types per category live in `lib/catalog.ts` (`TYPES_BY_CATEGORY`); admin forms and zod validation both enforce it. Add a new type in `schema.prisma` enum **and** `lib/catalog.ts` (label, category list, tile image).
- **Sizes** are only `XS..XXL` (enum). Jeans/trousers waist sizes are described in the product description (S=30, M=32...).
- **Colors:** admin picks from `availableColors` in `lib/product-options.ts`. Stored per product as `{name, value}`; `ProductVariant.color` must equal the color **name**.
- **Stock is per variant** (`ProductVariant`: size + color). `Product.stock` is deprecated; never read it.
- **Money:** DB `Product.price` is **rupees, GST-inclusive**. All calculations in `lib/pricing.ts` use **paise (integers)**. Convert with `toPaise/fromPaise`, display with `formatINR`.
- **GST (`lib/gst.ts`):** 5% up to Rs 2,625, 18% above Rs 2,950. Prices between Rs 2,626 and Rs 2,950 are **invalid** and rejected. Tax is contained in the price, never added on top. Confirm rates/HSN with the owner's CA.
- **Shipping (`lib/shipping.ts`):** by PIN code zone. Mumbai free; Near Mumbai Rs 40 (free from Rs 500); rest of Maharashtra Rs 80; rest of India Rs 120. Charges are edited only in `SHIPPING_ZONES`. FAQ text reads from it. Announcement bar/product page/footer text must stay consistent with it.
- **Server never trusts the browser:** `priceCart()` reloads prices, checks archived products, variant existence and stock. Never use cart prices for money.
- **Orders:** COD goes through `placeOrder`. Card payments create the order **only in the Stripe webhook** after payment (`createOrder` is internal, no `"use server"`; do not expose it). If fulfilment fails, the webhook auto-refunds. Stock is decremented atomically inside the transaction.
- **Order status** changes follow `ALLOWED_TRANSITIONS` (`lib/order-status.ts`). Delivered and cancelled are final.
- **Order snapshots:** order items store name, image, GST and HSN at purchase time; addresses on orders are frozen copies (`isSnapshot`). Do not make old orders read live product data.
- **Deleting products:** products that appear in orders are **archived** (`archivedAt`), not deleted. Every storefront query must filter `archivedAt: null`.
- **Admin:** role `ADMIN` on `user.role`. Pages use `requireAdmin()`, API routes use `getAdminStatus()` (JSON 401/403). Make a user admin by setting their `role` in the DB.
- **Images:** max 4 per product, 5 MB each, first image = card image, uploaded to Cloudinary (folder `fashion-website`, converted to WebP). Static site images are WebP under `public/images/{hero,cat,banner,header,pages,social,logo}`.

## UI conventions
- Brand: cream `background`, beige `surface`, navy `primary`, gold `gold`/`accent`. Use tokens (`bg-primary`, `text-muted-foreground`, `border-border`), not hard-coded hex.
- Fonts: Playfair Display (`font-heading`, applied automatically to `h1/h2`) + Inter. Loaded with `next/font` in `app/layout.tsx`.
- Server components by default. Add `"use client"` only for interactivity (navbar, slider, product page, wishlist, checkout, admin forms).
- Use `next/image` with correct `sizes`; only the first hero slide needs `priority`. Remote images only from `res.cloudinary.com`.
- Mobile first: always check 390px. Flex children that must shrink/truncate need `min-w-0`. Do not combine `aspect-ratio` with flex `stretch` (caused the product-page blow-up before).
- Accessibility: icon-only buttons need `aria-label`; carousels/accordions keep their aria attributes; keep keyboard focus states.
- Next 16: `params`/`searchParams` are **Promises**. `LayoutProps` is a global type generated by `next typegen` (a tsc error about it before the first `next dev/build` is normal).
- Files use **CRLF** line endings (Windows). Keep them when editing.
- Wishlist and cart live in the browser (`localStorage` via Zustand `persist`, `skipHydration`, rehydrated in `providers/CartHydration.tsx`). Use the `use*Hydrated` hooks to avoid hydration mismatches.

## Known issues and TODO
- [x] Mobile horizontal overflow at 390px fixed (`AnnouncementBar` `<p>` has `min-w-0`). Re-check at 390px after touching the top bar.
- [ ] `CategoryRow` first tile sits flush against the left edge on mobile (`snap-start` needs scroll padding, e.g. `scroll-pl-4`).
- [ ] Hero slider: only slide 1 has `priority`; Next warns when slide 2 becomes LCP. Slider dots, footer links and "View all" links are small tap targets on mobile.
- [ ] `lib/store-info.ts` has **placeholder** address, phone and email. Replace with real details.
- [ ] Newsletter form is UI only (does not store emails).
- [ ] Terms, Privacy, Cookies and Returns text is generic; the owner must review it (7-day return and COD refund wording is an assumption).
- [ ] No Sale page (schema has no discount/MRP field), no reviews/ratings, no size-guide chart, wishlist is not synced to the account.
- [ ] `README.md` is still the create-next-app default and contains a stray Prisma error note.
- [ ] No automated tests. Verify with lint, `tsc --noEmit`, `pnpm build`, and a visual check (see below).

## How to verify UI changes
1. `pnpm exec tsc --noEmit` and `pnpm lint` must pass.
2. Check in a browser at **390x844** (mobile) and **1440x900** (desktop): no horizontal scroll, no overlap, no console errors.
3. Playwright MCP can drive the local site (`http://localhost:3000`); full-page screenshots may exceed the size limit, so take viewport screenshots while scrolling.
4. Do not claim a layout is fixed unless it was actually viewed in a browser.
