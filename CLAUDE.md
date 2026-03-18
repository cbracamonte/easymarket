# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev          # Start dev server (http://localhost:3000)
npm run build        # Production build
npm run start        # Start production server
npm run lint         # Run ESLint (flat config, ESLint 9)
```

No test framework is configured yet.

## Tech Stack

- **Next.js 16** (App Router) + **React 19** + **TypeScript**
- **Supabase** — PostgreSQL database + file storage + RLS
- **NextAuth v5 (beta)** — Google OAuth + email/password credentials, JWT strategy
- **Stripe Connect** — Express accounts, destination charges, 5% platform fee
- **Resend** — Transactional email
- **Twilio** — WhatsApp notifications (optional, degrades gracefully)
- **Tailwind CSS v4** + **Lucide React** icons
- **Zod v4** — Schema validation

## Architecture

### Path alias
`@/*` maps to `./src/*`

### Data flow pattern
Server components fetch data → Client components handle interactivity → Server Actions (`"use server"`) handle mutations → API routes handle external integrations (Stripe webhooks, auth registration).

### Key modules in `src/lib/`
| File | Purpose |
|------|---------|
| `auth.ts` | NextAuth config: Google + Credentials providers, Supabase adapter, JWT strategy. User ID injected into token via callbacks. |
| `stripe.ts` | Stripe client init |
| `supabase/server.ts` | Admin Supabase client (bypasses RLS) — use in API routes/server actions only |
| `supabase/client.ts` | Browser Supabase client (respects RLS) |
| `notifications.ts` | Orchestrates email (Resend) + WhatsApp (Twilio) via `Promise.allSettled()` — never fails even if one channel is down |
| `constants.ts` | Platform fee (5%), prohibited keywords for content moderation, image limits, condition labels |
| `resend.ts` | Email sender for sale notifications |
| `twilio.ts` | WhatsApp message sender |

### Auth & route protection
`src/middleware.ts` protects `/seller`, `/orders`, `/checkout`, `/profile` — redirects unauthenticated users to `/login?callbackUrl=<original-path>`.

### Server action pattern
All server actions follow the same structure:
1. Auth check (`await auth()`) → return error if no session
2. Permission check (verify resource ownership, e.g. seller ID matches)
3. Validation (Zod schema + business logic like prohibited keywords)
4. Mutation via admin Supabase client
5. Audit trail (insert to `order_status_history` on status changes)
6. Return `{ success: true, ...data }` or `{ error: "message" }`

Server actions live colocated with their routes:
- `src/app/seller/products/actions.ts` — Product CRUD (soft-delete via status)
- `src/app/seller/orders/actions.ts` — Order status transitions (validated against `VALID_TRANSITIONS`)
- `src/app/profile/actions.ts` — Profile updates

### Stripe integration flow
1. **Seller onboarding:** `create-connect-account` → `onboarding-link` → Stripe KYC
2. **Purchase:** `create-checkout` creates the order record first (`pending_payment`), then builds a Stripe Checkout session with `application_fee_amount` + `transfer_data.destination` (destination charge pattern)
3. **Webhook** at `/api/webhooks/stripe` verifies signatures and handles `checkout.session.completed` (marks order paid, product sold, notifies seller) + `account.updated` (syncs Stripe Connect status)

### Database
Schema lives in `supabase/schema.sql`. Key tables: `next_auth.users`, `seller_profiles`, `products`, `orders`, `order_status_history`, `cities`, `categories`. All tables have RLS policies.

Important patterns:
- **Cents-only pricing** — all prices stored as integers (PEN currency), formatted with `formatPEN()` → `"S/ X.XX"`
- **Soft deletes** — products use `status` column (`active`, `inactive`, `sold`, `deleted`), never hard-deleted
- **Audit trail** — `order_status_history` maintains immutable log of all order state changes
- **State machine** — `VALID_TRANSITIONS` map in `src/types/index.ts` enforces valid order status transitions server-side

### Types
`src/types/index.ts` — All shared types, status enums (`OrderStatus`, `ProductStatus`, `ProductCondition`), `formatPEN()` helper, `generateOrderNumber()` (base36 timestamp + random suffix), `VALID_TRANSITIONS` map, Spanish-language `ORDER_STATUS_LABELS`.

### UI language
All user-facing text, labels, error messages, and order statuses are in **Spanish** (Peruvian market context — Trujillo).

## Environment Variables

Required in `.env.local`:
- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
- `AUTH_SECRET`, `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`
- `STRIPE_SECRET_KEY`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, `STRIPE_WEBHOOK_SECRET`
- `RESEND_API_KEY`
- `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_WHATSAPP_FROM` (optional)
- `NEXT_PUBLIC_APP_URL`
