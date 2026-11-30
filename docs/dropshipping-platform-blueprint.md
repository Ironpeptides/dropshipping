# Dropshipping Ecommerce Platform Blueprint

**Purpose:** build a new, secure ecommerce company platform by reusing the useful storefront, dashboard, and editorial patterns in the sashifits project while replacing peptide-specific rules and strengthening authorization, inventory, supplier fulfillment, and maintainability.

**Prepared:** 30 November 2026  
**Audience:** product owner, CTO, and engineers implementing the first production release

---

## 1. Recommendation and scope

Start a **new application in a new repository** and selectively port components and workflows from sashifits. Do not make the new company a copy of the existing repository with a new logo. That repository has useful commerce screens, but it also contains inventory-SaaS and agency scaffolding, peptide-specific content and data, overlapping server actions and API routes, uneven server-side authorization, older authentication and database setup, and a service worker rule that can cache general API responses. A clean application lets the new company keep the familiar buyer, affiliate, admin, inventory, checkout, and blog functions without inheriting those risks.

This blueprint assumes one operating company and one storefront at launch. The data and authorization model includes a `storeId`/scope boundary so more stores, supplier users, or portals can be added without making portal names the security model. Keep the initial release narrow: one locale, one currency, one shipping policy, one payment processor, and a supplier workflow that staff can operate manually. Add multiple currencies, suppliers, regions, and automation after the core order-to-delivery path is reliable.

### Product portals

| Portal | Initial capabilities | Security boundary |
|---|---|---|
| Buyer | Account, addresses, order history and tracking, cart, wishlist, reviews, support | A buyer may access only their own account, addresses, orders, reviews, and support records. |
| Affiliate | Referral link/code, clicks, attributed orders, commission ledger, payout profile and payout status | An affiliate sees only their own attribution and commissions. They do not see customer addresses, payment details, or other affiliates' data. |
| Admin | Catalog, suppliers, inventory, orders, fulfillment, affiliates, blog, customers, users, roles, reports, settings, audit log | Staff are granted narrow permissions. High-impact actions require stronger checks and are audited. |
| Future portals | Supplier, support agent, warehouse operator, merchandising, or another portal | Add a portal definition, routes, navigation, permissions, and policies; keep authorization decisions in the shared server-side policy layer. |

Portals are separate workspaces and navigation experiences. They are **not** a replacement for resource-level authorization. A user can have more than one role or portal assignment, and every server operation still checks the actor, permission, resource ownership, and store scope.

## 2. What to reuse from sashifits

Use the current project as a **reference implementation and component source**, not as the security or data-model authority for the new app.

| Existing project path | Reuse or adapt | Required change |
|---|---|---|
| `app/(home)/` | Storefront page structure, product listing/detail patterns, cart, wishlist, checkout success/failure pages, public policy page layout | Rebuild around standard ecommerce product options, supplier availability, delivery estimates, returns, and the new brand. Remove every peptide-specific field or route. |
| `app/(dashboard)/dashboard/` | Dashboard shell, tables, filters, pagination patterns, forms, reports layout | Replace dashboard-wide assumptions with separate buyer, affiliate, and admin workspaces. Every data query and mutation needs server-side policy enforcement. |
| `components/Forms/products/` | Tabbed product editing and image/variant form ideas | Replace batch, purity, CAS/formula, COA, and certificate fields with supplier mappings, fulfillment mode, supplier cost, shipping origin, lead time, inventory source/freshness, and product options. |
| `components/dashboard/Tables/`, `components/DataTableComponents/` | Table primitives, search/filter/sort/pagination UI | Confirm accessibility and performance; never fetch all rows just to filter in the browser. |
| `app/(dashboard)/dashboard/blogs/`, `components/dashboard/blogs/`, `actions/blogs.ts` | Blog editor, categories, published listing, slug and metadata workflow | Remove peptide relations and peptide routes. Add safe rich-text/Markdown rendering, author permissions, draft/scheduled/published states, and SEO validation. |
| `components/checkout/`, `app/checkout/`, selected `app/api/order/` routes | Checkout UX and payment-provider integration patterns | Keep one chosen processor first. Rebuild pricing and payment persistence so the server calculates every total and signed provider events drive state changes. |
| `components/email-templates/` | Receipt and account-email design patterns | Adapt branding and templates; queue sends after committed state changes, avoid exposing unnecessary personal data, and handle retries. |
| `prisma/schema.prisma` | Domain discovery: product, variants, cart, wishlist, orders, addresses, coupons, affiliate commission, blogs, roles | Do not copy the schema wholesale. Replace peptide-only fields, Float money, and inventory counters with the model in this blueprint. Generate a fresh schema and migrations. |
| `lib/mail-service.ts`, `lib/uploadthing.ts`, `lib/export.ts`, `lib/exportDataToExcel.ts` | Provider integration examples and export UI patterns | Revalidate server permissions, file type/size, privacy, export scope, and provider secrets before adopting code. |
| `components/ui/`, `components/FormInputs/` | Reusable design primitives, if dependencies and licenses fit | Copy selectively and keep a small, documented UI system. Avoid duplicating a large `components/ui` tree without knowing its dependency versions. |

### Do not copy as-is

- `config/permissions.ts`, `config/server-permissions.ts`, `hooks/usePermissions.ts`, and `actions/roles.ts`: the current permission list is broad CRUD-by-module, UI permission checks are easy to confuse with security, and role-management actions do not consistently authorize their caller. Build the policy layer below.
- `config/auth.ts`, `next-auth.d.ts`, `app/api/auth/`, and the seed scripts: replace the current authentication integration with the selected current auth library, fresh safe seeds, and an explicit MFA policy for privileged accounts.
- `lib/stock.ts`, current checkout totals, and provider webhook state changes: use the reservation/ledger/outbox design below. Existing stock decrements update product and variant counters without an append-only inventory ledger and are not sufficient for supplier-available dropship stock.
- `next.config.ts`, `public/sw.js`, `public/manifest.json`: do not carry forward a broad service-worker rule that can cache `/api/*` responses. Add a PWA only after private data routes are explicitly excluded and cache behavior is tested.
- `prisma/seed.ts`, `prisma/seed2.ts`, and `README.md` seed instructions: the current README contains example credentials, and seed files create demo accounts. Create development-only seeds with random credentials and production guards.
- `.env`: **never copy or commit this file**. Create a new environment-variable inventory and rotate any credentials that have ever been exposed or reused.
- `components/agency/`, `app/(agency)/`, inventory SaaS mock pricing, peptide pages, peptide educational content, and policy text without legal review. These are not the target company's actual products, offer, or approved customer claims.

## 3. Stack and initial project setup

Use the latest stable Next.js App Router scaffolding, a TypeScript-first codebase, PostgreSQL, and a supported ORM/authentication integration. Version information below was checked against official documentation on 30 November 2026. At that time, Next.js documentation reports v16.4.6 as the latest docs version; Prisma 7 is generally available and Prisma 8 is a release candidate, and Better Auth's Prisma adapter documentation says it does not yet support Prisma 8. Recheck the linked docs before installing because versions change.

### Step 1: create a clean project

Open a terminal in the parent directory where the new company repo should live. Keep it separate from the sashifits folder.

```bash
pnpm create next-app@latest new-store
cd new-store
pnpm dev
```

Choose TypeScript, ESLint, Tailwind CSS, App Router, and the recommended bundler defaults in the interactive prompts. A `src/` directory is optional; this blueprint uses `src/` to keep application code together. If choosing `src/`, place `app/`, `components/`, `lib/`, and `server/` under `src/`. The official CLI has prompts and defaults that can change, so use the current [Next.js installation guide](https://nextjs.org/docs/app/getting-started/installation) if flags or prompts differ. Confirm that the starter page loads at `http://localhost:3000` before adding database or auth code.

Install a Node.js release supported by both the selected Next.js release and Prisma 7. Use an actively supported LTS release; the Prisma 7 guidance currently calls for recent Node 22/24/26 releases. Commit the generated lockfile and use the same package manager in CI and deployment.

### Step 2: add the core packages

The commands below use the stable Prisma 7 major line. Do not use an unpinned Prisma `@latest` while it resolves to a Prisma 8 release candidate unless the Better Auth adapter has explicitly added support and the team has tested it.

```bash
pnpm add better-auth @better-auth/prisma-adapter
pnpm add @prisma/client@7 @prisma/adapter-pg@7 pg zod server-only
pnpm add -D prisma@7
pnpm exec prisma init --datasource-provider postgresql --output ../src/generated/prisma
```

Prisma 7 uses an explicit generated-client output path and a PostgreSQL driver adapter. Follow the exact generated config filename and setup emitted by the installed Prisma 7 CLI; recent releases use `prisma.config.ts`/`prisma7.config.ts` naming variations. See the [Prisma 7 upgrade and setup documentation](https://www.prisma.io/docs/guides/upgrade-prisma-orm/v7) and [Better Auth Prisma adapter setup](https://www.better-auth.com/docs/adapters/prisma). Keep `prisma`, `@prisma/client`, and `@prisma/adapter-pg` on matching major versions.

Add focused dependencies only when a feature needs them. Examples: Stripe SDK and Elements for card checkout, an email provider, an object-storage uploader, rate limiting, and an editor. Do not install all the sashifits dependencies by copying `package.json`; the current app contains packages for maps, crypto, PWA, multiple payment gateways, animations, and inventory SaaS that the new store may never use.

### Step 3: configure environment variables

Create `.env.example` with **names and safe placeholders only** and add `.env*` to `.gitignore`, except `.env.example`. Keep local, preview, and production secrets in the selected host's secret manager.

```dotenv
DATABASE_URL=
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=http://localhost:3000
NEXT_PUBLIC_SITE_URL=http://localhost:3000
PAYMENT_SECRET_KEY=
PAYMENT_WEBHOOK_SECRET=
EMAIL_API_KEY=
OBJECT_STORAGE_TOKEN=
RATE_LIMIT_URL=
RATE_LIMIT_TOKEN=
```

Use the names required by the selected providers. `NEXT_PUBLIC_` values are delivered to the browser; never put a secret in a public variable. Validate configuration at application startup with a schema (for example, Zod), fail closed when required production settings are missing, and do not provide fallback payment addresses or signing secrets in source code. Generate the Better Auth secret with a cryptographically secure generator. Do not paste credentials into the blueprint or git history.

### Step 4: create and migrate the database

1. Create separate local/development, preview/staging, and production PostgreSQL databases.
2. Put the local URL in `.env` and make sure the Prisma config imports `dotenv/config` (or otherwise loads local environment variables) before reading `DATABASE_URL`.
3. Add `prisma/schema.prisma` models from Section 6 and Better Auth's required models. Generate the auth schema using `pnpm dlx auth@latest generate` (or the CLI command specified by the installed Better Auth version), then merge its models with the app schema instead of creating duplicate `User` models.
4. Generate the Prisma client and create the first migration:

```bash
pnpm exec prisma generate
pnpm exec prisma migrate dev --name init
```

5. Use checked-in migrations for every schema change. In production, apply committed migrations with `pnpm exec prisma migrate deploy`. Do not use `db push` as the normal production migration process.
6. Seed only local/test data. Create the first production administrator through a controlled, audited bootstrap process; do not commit a default administrator password.

### Step 5: add quality gates before business features

Add scripts for `dev`, `build`, `start`, `lint`, `typecheck`, `test`, and `db:migrate`. Configure CI to install from the lockfile, generate Prisma Client, run lint/typecheck/tests, build, and validate migrations. The current sashifits `package.json` has a lint/build path but no test script, so build this baseline rather than assuming it exists.

## 4. Target folder structure

This layout follows Next.js App Router and separates presentation, domain logic, persistence, and security policy. Keep the security-sensitive DAL server-only.

```text
src/
  app/
    (storefront)/                 # home, catalog, product, cart, checkout, blog
    (buyer)/account/               # account, addresses, orders, wishlist
    (affiliate)/affiliate/         # referrals, conversions, commissions, payouts
    (admin)/admin/                 # protected operator workspace
    api/auth/[...all]/route.ts     # Better Auth handler
    api/webhooks/payments/route.ts # provider callbacks, as needed
    api/webhooks/suppliers/[key]/route.ts
    layout.tsx
  components/
    storefront/
    buyer/
    affiliate/
    admin/
    shared/
    ui/
  features/
    catalog/
    cart/
    checkout/
    orders/
    inventory/
    suppliers/
    affiliates/
    blog/
    identity/
  server/
    auth.ts
    prisma.ts
    env.ts
    dal/
      session.ts
      authorize.ts
      catalog.ts
      cart.ts
      orders.ts
      inventory.ts
      affiliates.ts
      blog.ts
    policies/
      permission-catalog.ts
      evaluator.ts
      resource-policies.ts
    services/
      pricing.ts
      checkout.ts
      payments/
      suppliers/
      inventory.ts
      affiliate-attribution.ts
      outbox.ts
  generated/prisma/               # generated; ignored by git
prisma/
  schema.prisma
  migrations/
  seed.ts
tests/
  unit/
  integration/
  authorization/
  e2e/
```

Route groups such as `(admin)` do not appear in public URLs. Add a portal by adding pages/components and a portal registry entry; avoid a separate copy of auth logic for each portal.

## 5. Identity, roles, permissions, and portals

### 5.1 Separate four concepts

1. **Authentication:** Better Auth validates identity and manages sessions.
2. **Portal access:** the user may enter the buyer, affiliate, or admin workspace.
3. **Permission:** the user may perform an action such as `orders.refund`.
4. **Resource policy:** the requested row belongs to the user/store or is otherwise in scope.

A role called `admin` is not by itself adequate authorization for every action. Check permissions and the target resource at the server boundary.

### 5.2 Recommended permission catalog

Use resource-action pairs with explicit permissions, not a generic `read/create/update/delete` blanket over every module. Example permission codes:

```text
catalog.product.read_public
catalog.product.manage
inventory.stock.read
inventory.adjust
orders.read_own
orders.read_store
orders.fulfill
orders.refund
suppliers.manage
affiliates.read_own
affiliates.manage
commissions.read_own
commissions.approve
commissions.pay
blog.read_public
blog.manage
users.read
users.invite
access.roles.read
access.roles.manage
settings.manage
audit.read
```

Split dangerous capabilities. For example, `orders.fulfill`, `orders.cancel`, and `orders.refund` should be separate. An affiliate must not gain admin permissions by receiving a broad `dashboard.read`. Public catalog/blog reads need no authenticated role. Define an exhaustive permission catalog in code, validate role grants against it, and seed permissions/roles with migrations or idempotent scripts.

### 5.3 Data model for extensible access

Use normalized relations rather than storing a `permissions: string[]` JSON array in a `Role` record. A starting model set:

```text
User            # Better Auth user, plus only app-owned profile fields
Portal          # key, label, enabled, route prefix
Permission      # code, description, portalKey, resource, action
Role            # key, displayName, systemManaged, scopeType
RolePermission  # roleId + permissionId, unique pair
UserRole        # userId + roleId + optional storeId, assignedBy, createdAt
AccessAudit     # actorId, targetUserId/roleId, action, details, timestamp
```

Examples of system roles: `buyer`, `affiliate`, `catalog_manager`, `fulfillment_agent`, `support_agent`, `admin`, `super_admin`. Keep an explicit `portalKey` for navigation/workspace discovery, but have the authorization evaluator verify the actual permission and data scope. `super_admin` should be rare, MFA-protected, explicitly granted, and audited. Avoid one enum containing every future portal or using role names directly as access checks.

If using store-scoped roles, include `storeId` on role assignments and business rows. Use composite constraints/indexes to prevent cross-store references. Ensure every query obtains the active store from a server-verified membership, never from an untrusted request body alone.

### 5.4 Authorization flow

Create `src/server/dal/session.ts` to require an authenticated session and load the current user's active role assignments. Create `src/server/policies/evaluator.ts` with a central decision function that takes:

```ts
type AccessRequest = {
  actorId: string;
  permission: PermissionCode;
  storeId?: string;
  resource?: { ownerId?: string; storeId?: string; id?: string };
};
```

The evaluator should grant only when the actor has an active role containing the permission and the assignment covers the requested store/scope. Resource policy then checks ownership or related constraints. Missing session, unknown permission, missing scope, disabled user, or failed query means **deny**. Never accept `actorId`, role, permission list, store membership, price, or ownership as truth from the browser.

Use authorization in the DAL **before selecting or mutating protected data**. Example pattern:

```ts
// src/server/dal/orders.ts
import "server-only";
import { requireSession } from "./session";
import { authorize } from "@/server/policies/evaluator";
import { prisma } from "@/server/prisma";

export async function getOrderForActor(orderId: string) {
  const actor = await requireSession();
  const order = await prisma.order.findFirst({
    where: { id: orderId, storeId: actor.storeId },
    select: { id: true, buyerId: true, storeId: true, status: true, totalMinor: true, currency: true },
  });
  if (!order) return null;

  const allowed = await authorize({
    actorId: actor.id,
    permission: "orders.read_store",
    storeId: order.storeId,
    resource: { id: order.id, ownerId: order.buyerId, storeId: order.storeId },
  });
  if (!allowed) throw new Error("FORBIDDEN");
  return order; // Minimal DTO, not a raw Prisma row
}
```

For buyer self-service, authorize `orders.read_own` and additionally require `order.buyerId === actor.id`. For affiliate records, scope by `affiliateUserId === actor.id`. Where practical, constrain ownership in the database query itself so unauthorized rows are never loaded.

Server Actions and Route Handlers are public request surfaces even when called by your own UI. Parse inputs with Zod, derive the actor from the session, call the DAL/policy layer, and return an allow-listed DTO. Components may hide buttons based on permission state for a better user experience, but that check is never the security check. Next.js recommends a server-side Data Access Layer with authorization and minimal DTOs; its [authentication guide](https://nextjs.org/docs/app/guides/authentication) also says to secure Server Actions and Route Handlers individually.

Use `src/proxy.ts` only for lightweight optimistic redirects such as sending an unauthenticated user to login or keeping an admin page from rendering. Next.js 16 calls this convention **Proxy** (formerly Middleware) and explicitly says it is not a full session/authorization solution. Database-backed authorization remains in the DAL and each mutation. See the [Proxy guide](https://nextjs.org/docs/app/getting-started/proxy).

### 5.5 Role administration safeguards

- Only a role with `access.roles.manage` can create or edit roles.
- Do not allow an admin to grant permissions they do not themselves hold; reserve `super_admin` grants to an audited break-glass process.
- Protect system roles from accidental deletion or privilege reduction.
- Revoke sessions or refresh authorization state after role changes; do not rely indefinitely on a stale token containing a permission snapshot.
- Record actor, target, before/after role grants, timestamp, request ID, and reason in an append-only audit event.
- Prevent privilege escalation via self-assignment, invite acceptance, affiliate signup, OAuth account linking, or changing a URL ID.
- Require MFA for privileged users; use least privilege, deny-by-default, and authorization tests as recommended by the [OWASP Authorization Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html).

## 6. Ecommerce, dropshipping, and inventory data model

Start with these domain models. Exact Prisma syntax and relations should be finalized with the implementer, but keep the concepts separate rather than putting everything in `Product.stock`.

### Catalog and supplier offers

- `Product`: buyer-facing title, description, slug, category, publication state, images, SEO, and merchandising data.
- `ProductVariant`: option combination (color/size/etc.), SKU, barcode, and sellable price. Require a variant when options create distinct fulfillment SKUs.
- `Supplier`: business identity, support contact, status, API mode, credentials reference, shipping/return terms. Encrypt credentials or place them in a secrets manager; store only a key reference in the database.
- `SupplierOffer`: supplier + variant mapping, external product/SKU ID, supplier cost, supplier-reported availability, currency, shipping origin, promised handling/transit range, last sync time, and enabled state.
- `ProductSupplier`: mapping for multiple suppliers and a preferred/fallback supplier. Never assume a single supplier is permanently available.

One storefront product may have several supplier offers. Keep the retail sale price independent from supplier cost and supplier availability.

### Inventory and availability

Model both stocked and dropshipped products with a `fulfillmentMode` (`STOCKED`, `DROPSHIP`, optionally `HYBRID`). For stocked items, track location-level on-hand and reserved quantities. For dropship items, availability is a **supplier offer snapshot**, not company-owned physical stock. Track `supplierAvailableQty`, `lastSyncedAt`, sync result, and a configured freshness threshold. If supplier stock is stale or unavailable, mark the offer unavailable or require manual confirmation instead of promising inventory you cannot verify.

Create an append-only `InventoryMovement` ledger for adjustments, receipts, reservations, releases, fulfillment, returns, damage, and reconciliation. Record source, reason, actor, order/supplier line, timestamp, and quantity delta. Keep a cached `InventoryBalance` only as a performance projection that can be rebuilt from the ledger. For dropship availability, record supplier snapshots as timestamped observations; do not mix those values with owned stock.

Key invariants:

1. Available owned stock = on-hand minus active reservations; it cannot become negative.
2. A reservation is created atomically with order state and is released on payment failure/expiry/cancellation as policy requires.
3. A successful payment is processed idempotently and never double-subtracts stock or creates duplicate supplier orders.
4. Supplier stock/cost snapshots used for an order are stored on that order line, preserving what was shown and chosen at purchase time.
5. An operator adjustment requires a reason and emits an audit/ledger event; do not edit a stock counter directly.
6. Stale supplier feeds, supplier API failures, and stock discrepancies create alerts and an explicit sellability decision.

### Order, payment, and fulfillment

- `Order` and `OrderLine`: buyer/store, immutable product/variant snapshots, requested quantity, sale price, discounts, tax/shipping totals, currency, status, and accepted terms. Use integer minor units plus currency, or a carefully selected exact decimal representation; never use floating-point for money.
- `Payment` and `PaymentEvent`: provider IDs, amount, currency, status, signature verification result, and unique event/transaction IDs. Keep webhook raw payload only if required and safely redacted/retained.
- `SupplierPurchaseOrder` and `SupplierPurchaseLine`: supplier-specific procurement request, external idempotency key, submitted/acknowledged/rejected status, wholesale price snapshot, and supplier response reference.
- `Fulfillment` and `TrackingEvent`: allow one customer order to split into multiple supplier parcels. Store carrier, tracking code, estimated arrival, shipped/delivered timestamps, and event source.
- `ReturnCase`/`Refund`: explicit return approval, refund amount, restock decision, supplier recovery state, and audit trail.
- `OutboxEvent`: durable record to queue provider/supplier/email work after the database transaction commits.

Keep statuses explicit and transitions validated, e.g. `PENDING_PAYMENT -> PAID -> SUPPLIER_SUBMISSION_PENDING -> SUPPLIER_ACCEPTED -> PARTIALLY_SHIPPED -> DELIVERED`. Exceptions such as supplier rejection, cancellation, refund, and partial shipment need their own allowed transitions. Do not set an order to paid based on the browser's success redirect.

### Affiliates and commission ledger

Use `AffiliateProfile`, `ReferralCode`, `ReferralClick` (privacy-reviewed), `Attribution`, and `CommissionEntry`. Define attribution rules (first/last click, window, self-referrals, coupon priority) before coding. Create commission entries only after qualifying captured payment, keep them pending through the return/chargeback window, reverse them on refunds, and make payouts a separate audited payment workflow. Use a ledger with unique order/affiliate attribution constraints so retries cannot duplicate commission.

### Blog

Keep `BlogPost`, `BlogCategory`, author relationship, slug, excerpt, content, cover media, `draft/scheduled/published/archived` status, publication time, canonical URL, title/description metadata, and revision history. Remove `peptideInfoId`, topic pages, dosage/safety/benefits fields, and any clinical/research-specific templates. Sanitize rendered rich text and restrict upload types and sizes. Public queries return only published posts; write operations require `blog.manage`.

## 7. Main user journeys and server-side design

### Buyer purchase

1. Public catalog queries expose only active/published products and safe supplier availability summaries.
2. Cart stores product/variant identifiers and quantity. The browser's displayed price is only indicative.
3. Checkout loads product, variant, coupon, shipping, and tax data from the server and recalculates totals. Reject inactive products, unavailable variants, invalid coupons, and out-of-scope addresses.
4. In a database transaction, create an order snapshot, reserve owned stock where applicable, create a pending payment record, and add an outbox event if required.
5. Redirect to the payment provider or confirm a provider payment intent. Store provider identifiers server-side.
6. Verify the webhook signature over the raw request, validate expected amount/currency and order state, enforce unique event idempotency, and update order/payment/reservation state atomically.
7. Emit a supplier submission outbox event for paid dropship lines. A background worker submits the supplier order with an idempotency key; do not make an external supplier request while holding a database transaction open.
8. Track supplier acceptance, shipment, partial shipment, delivery, and exceptions. Notify the buyer after committed events.

### Supplier workflow

Build the first supplier integration as a manual admin workflow if no confirmed API contract exists: operator selects supplier offers, exports/submits a purchase order, then records acceptance/tracking. Put a typed `SupplierAdapter` interface around this workflow so a later API adapter can be added without changing buyer checkout. Reconcile supplier order status regularly and alert on unacknowledged paid orders.

For automated suppliers, use a worker/queue with retry backoff, maximum attempts, dead-letter/manual-recovery handling, idempotency keys, and request/response redaction. Define supplier timeout, partial availability, price changes, cancellation, and tracking-update behavior. Never let a supplier callback arbitrarily overwrite order ownership or paid totals.

### Recommended application pattern

Pick one internal data access pattern and use it consistently. For this new project, use a **server-only DAL** as the security boundary. Server Components call query functions; Server Actions handle first-party form mutations; Route Handlers are reserved for external webhooks or public/integration APIs. Both Server Actions and Route Handlers call the same validation, authorization, service, and DAL functions. This avoids the mixed API/server-action patterns currently present in sashifits. Next.js [data security guidance](https://nextjs.org/docs/app/guides/data-security) recommends a DAL for new projects, with authorization and minimal DTOs.

Suggested layers:

```text
UI -> schema validation -> domain service -> DAL/policy -> Prisma -> PostgreSQL
                                      \-> outbox -> worker -> supplier/payment/email provider
```

## 8. Feature build order

### Phase A: foundation

- Create fresh repo, Next.js scaffold, formatting/lint/typecheck/CI, env validation, database, Prisma migrations, Better Auth, session helpers, audit logging, and admin bootstrap.
- Define permission catalog and deny-by-default evaluator before protected pages.
- Add authorization matrix and test fixtures (buyer A/B, affiliate A/B, support, fulfillment, admin).

### Phase B: buyer commerce

- Product/category/variant admin and public product pages.
- Supplier offers, manual availability, product search, cart, server pricing, address book, coupons, payment integration, order detail/status, receipts, wishlist, and reviews.
- Build stock reservation, payment idempotency, refunds/cancellations, and order history before opening checkout to real customers.

### Phase C: admin and operations

- Admin dashboard, orders, suppliers, inventory ledger, fulfillment queues, tracking, customer support, reports, settings, change audit, user invitation, permission-managed roles.
- Require reason and confirmation for high-impact inventory adjustments, refunds, supplier changes, and role grants.

### Phase D: affiliate and blog

- Affiliate invitation/approval, referral attribution, commission ledger, pending/approved/paid workflow, payout record, fraud checks, and self-only portal.
- Blog categories, editor, media, metadata, preview, publishing workflow, sitemap, and public listing/detail pages.

### Phase E: automation and expansion

- Supplier adapters, stock/cost feeds, supplier order API, multi-currency/tax, additional stores, additional portals, warehouse or support roles, and workflow automation.
- Add one integration at a time with a sandbox, reconciliation report, failure queue, and manual fallback.

## 9. File-by-file implementation plan

The list below is ordered so security and domain contracts are built before copying complex pages. Target paths assume a `src/` directory.

| Step | New file(s) | Build | sashifits reference |
|---|---|---|---|
| 1 | `src/server/env.ts`, `.env.example`, `src/server/prisma.ts`, `prisma/schema.prisma`, `prisma.config.ts` | Validate environment, Prisma 7 adapter singleton, base schema and migration setup | `prisma/db.ts` is the old singleton pattern; `prisma/schema.prisma` is a domain reference only. |
| 2 | `src/server/auth.ts`, `src/app/api/auth/[...all]/route.ts`, `src/server/dal/session.ts` | Better Auth configuration, handler, server session requirement, email verification and MFA policy | `config/auth.ts`, `app/api/auth/[...nextauth]/route.ts`, `components/Forms/LoginForm.tsx`, `components/Forms/RegisterForm.tsx` |
| 3 | `src/server/policies/permission-catalog.ts`, `src/server/policies/evaluator.ts`, `src/server/policies/resource-policies.ts`, `src/server/dal/authorize.ts` | Catalog, role/permission checks, ownership/store scope checks, deny default | Replace `config/permissions.ts`, `config/server-permissions.ts`, `hooks/usePermissions.ts`; do not carry their check-only behavior forward. |
| 4 | `src/features/portals/registry.ts`, `src/app/(buyer)/account/layout.tsx`, `src/app/(affiliate)/affiliate/layout.tsx`, `src/app/(admin)/admin/layout.tsx` | Portal metadata, guarded layouts, separate navigation/shells | `app/(dashboard)/layout.tsx`, `components/dashboard/Sidebar.tsx`, `Navbar.tsx` |
| 5 | `src/server/dal/catalog.ts`, `src/server/services/pricing.ts`, `src/app/(storefront)/products/`, `src/features/catalog/` | Public-safe catalog queries, product listing/details, search/filter, variants | `actions/products.ts`, `app/(home)/products/`, `app/(home)/product/`, `components/Forms/products/` |
| 6 | `src/server/dal/cart.ts`, `src/server/services/checkout.ts`, `src/app/(storefront)/cart/`, `checkout/` | Cart and server-recalculated checkout | `app/api/cart/`, `components/checkout/`, `app/api/order/create-payment-session/` (rebuild, do not copy total logic) |
| 7 | `src/server/services/inventory.ts`, `src/server/dal/inventory.ts`, `src/features/inventory/`, admin inventory pages | Movement ledger, supplier availability snapshots, reservations, alerts and reconciliation | `lib/stock.ts`, `app/(dashboard)/dashboard/inventory/`, `components/dashboard/Tables/BatchesTable.tsx` (UI only) |
| 8 | `src/server/dal/orders.ts`, `src/server/services/orders.ts`, `src/features/orders/`, `src/app/api/webhooks/payments/` | Order lifecycle, payment event dedupe, outbox and fulfillment queues | `actions/ordersEcomerce.ts`, `app/api/order/`, `app/api/webhooks/`, `components/orders/` |
| 9 | `src/server/services/suppliers/adapter.ts`, `src/server/services/suppliers/manual-adapter.ts`, admin supplier pages | Supplier catalog, purchase orders, tracking import, integrations | No complete supplier subsystem exists in the current project; implement new. |
| 10 | `src/server/dal/affiliates.ts`, `src/server/services/affiliate-attribution.ts`, buyer/affiliate UI and admin commission UI | Referral links, attribution, commission/payout ledger, self-only affiliate access | `actions/affiliate.ts`, `app/(dashboard)/dashboard/affiliate/`, coupon/commission models in schema (reference only). |
| 11 | `src/server/dal/blog.ts`, `src/features/blog/`, public `/blog` routes and admin blog routes | Adapt editorial system without peptide relations | `actions/blogs.ts`, `app/(dashboard)/dashboard/blogs/`, `app/(home)/blogs/`, `components/dashboard/blogs/` |
| 12 | `src/server/dal/users.ts`, `src/server/services/access-management.ts`, admin users/roles pages | Invites, roles, permission grants, revocation, audit review | `actions/users.ts`, `actions/roles.ts`, `app/(dashboard)/dashboard/users/` (UI reference only). |
| 13 | `src/app/(storefront)/legal/`, `src/app/robots.ts`, `sitemap.ts`, metadata | Brand-specific terms, privacy, shipping/returns, product claims and SEO | `app/(home)/legal/`, `app/sitemap.ts`, `app/robots.ts` (rewrite content; legal review required). |
| 14 | `tests/authorization/`, `tests/integration/`, `tests/e2e/`, CI workflow | Prove no cross-user or cross-role access and correct order/stock/payment flow | No test suite or test script was found in the current `package.json`. |

## 10. Security and quality checklist

### Identity and authorization

- [ ] Use a maintained auth library; verify email and use secure session cookies.
- [ ] Enforce MFA for admins and other high-impact users; rate-limit login, password reset, invites, and one-time codes.
- [ ] Every server action, route handler, DAL read, and DAL mutation has a server-side permission check.
- [ ] Every object lookup applies ownership and store scope; do not fetch by ID and trust the browser-provided owner.
- [ ] Default deny on missing/unknown role, permission, store, account state, or policy error.
- [ ] UI visibility is only a convenience; test forged direct requests and cross-user object IDs.
- [ ] Role grants cannot exceed the grantor's authority; sensitive role changes are audited and invalidate stale sessions.

### Commerce, payment, and inventory

- [ ] Recalculate every amount from database values; browser prices/discounts/tax/shipping are not trusted.
- [ ] Store money without floating-point error; validate provider amount and currency against the persisted order.
- [ ] Verify webhook signatures on the exact raw body; reject invalid signatures and unknown state transitions.
- [ ] Persist webhook event IDs uniquely and make repeated/reordered deliveries safe.
- [ ] Reserve inventory consistently, prevent overselling, and maintain an append-only movement/audit history.
- [ ] Track supplier availability freshness and supplier cost snapshots; alert when supplier submissions fail.
- [ ] Use an outbox/background worker for supplier, email, and retryable external work.
- [ ] Build reconciliation for payments, supplier orders, commissions, and refunds.

### Web, privacy, and operations

- [ ] Validate all inputs and output only explicit DTOs. Avoid returning raw user, provider, or Prisma records.
- [ ] Protect uploads with signed server authorization, file size/type limits, content validation, and non-public storage where appropriate.
- [ ] Use private/no-store headers for customer/admin/payment API responses. If adding PWA caching, exclude authenticated, cart, account, admin, payment, and API routes.
- [ ] Configure secure headers/CSP, CSRF/origin protections for cookie-authenticated mutations, request size limits, rate limits, and abuse monitoring.
- [ ] Redact passwords, tokens, addresses, payment data, supplier credentials, and webhook payloads from logs.
- [ ] Define backups, restore drills, monitoring, alerting, incident contacts, rollback, data retention, and deletion workflow.
- [ ] Review ecommerce, privacy, consumer, tax, shipping, affiliate disclosure, returns, and product-specific rules with counsel for launch markets.

## 11. Verification plan and launch gates

These checks belong in the build plan before launch. They are listed as planned work; no tests or runtime checks have been performed by this blueprint.

1. **Authorization matrix:** test anonymous, buyer A, buyer B, affiliate A, affiliate B, support agent, fulfillment agent, catalog manager, admin, and super-admin. Attempt both allowed and forbidden operations and cross-user/store IDs.
2. **Role administration:** verify a staff user cannot grant a permission they lack, assign `super_admin`, elevate themselves, or delete the last admin. Verify audit event and session revocation after grant changes.
3. **Pricing:** vary all client-supplied prices, coupon values, quantities, shipping IDs, currency, and hidden product IDs; server total must remain authoritative and invalid combinations must fail.
4. **Inventory concurrency:** run simultaneous checkouts against the last owned unit; only valid reservations succeed. Verify release on payment expiry/failure and no duplicate decrement on webhook replay.
5. **Payment callbacks:** test invalid signatures, wrong amount/currency, unknown order, duplicate event, delayed success, out-of-order failure/success, and retry after transient database failure.
6. **Supplier fulfillment:** test no response, timeout, duplicate request, rejection, partial availability, price change after checkout, split shipment, and missing tracking. A paid order must be visible in a recovery queue.
7. **Affiliate accounting:** test attribution precedence, cookie expiry, coupon collision, refund reversal, chargeback, duplicate callbacks, self-referral, and exactly-once payout ledger creation.
8. **Blog:** only published posts appear publicly; drafts cannot be loaded by guessable slug; editor XSS payloads are safely rendered/removed.
9. **Operations:** apply migrations to a clean database and staging database, restore from backup, verify alerts, deploy rollback, and payment/provider reconciliation.

Do not launch paid traffic until these gates pass, fulfillment ownership is clear, return/refund rules are live, and supplier stock/lead-time promises have a tested manual fallback.

## 12. Official implementation references

- [Next.js latest installation guide](https://nextjs.org/docs/app/getting-started/installation) - current CLI and recommended App Router defaults.
- [Next.js authentication guide](https://nextjs.org/docs/app/guides/authentication) - authentication, session management, and authorization distinctions; server-side checks for actions and handlers.
- [Next.js data security guide](https://nextjs.org/docs/app/guides/data-security) - server-only DAL, authorization, and safe DTO approach.
- [Next.js Proxy convention](https://nextjs.org/docs/app/getting-started/proxy) - Next.js 16 naming and Proxy's limited role in authorization.
- [Better Auth installation](https://www.better-auth.com/docs/installation) - secret/base URL setup and generated auth schema.
- [Better Auth Prisma adapter](https://www.better-auth.com/docs/adapters/prisma) - Prisma 7/PostgreSQL setup, generated client and adapter. It currently states Prisma 8 is not supported by the adapter.
- [Prisma ORM 7 upgrade guide](https://www.prisma.io/docs/guides/upgrade-prisma-orm/v7) - generated client, driver adapter, config and migration changes.
- [OWASP Authorization Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html) - least privilege, deny by default, and authorization validation.

## 13. Definition of done

The new platform is ready for a controlled launch when a buyer can browse and pay; an administrator can safely manage catalog, suppliers, stock, orders, affiliates, blog posts, users, and roles; an affiliate can see only their own results; a supplier fulfillment workflow can recover from failures; all payment and inventory transitions are auditable and idempotent; access-control tests pass across portals and ownership boundaries; and the team can deploy, monitor, restore, and roll back the system using written runbooks.
