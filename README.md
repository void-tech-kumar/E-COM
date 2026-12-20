# E-COM Marketplace

A multi-vendor marketplace for approved local shops. Built with Next.js, Neon Postgres, and Neon Auth; Vercel is the deployment target. Orders use cash on delivery only. Card, UPI, and other online methods are unavailable.

## Run locally
1. Use Node.js 22+ and run `npm ci`.
2. Copy `.env.example` to `.env.local`. Use a separate Neon development branch. Create the application schema by applying the SQL files in `db/` in numeric order with a migration owner. Give the application a separate read/write role scoped to the application schema, not an admin role. Keep all secrets out of Git.
3. Enable Neon Auth on the same development branch. Enable email/password with required email verification by OTP; the app initiates verification codes. Enable session revocation after password resets. Add the app origin to the Auth allowlist if required. Generate a unique `NEON_AUTH_COOKIE_SECRET` (for example, `openssl rand -base64 32`). Sign in as the explicitly designated, verified `ADMIN_EMAIL` to access `/admin`; no public signup can select the admin role.
4. Set serviceable `DELIVERY_PINS` and an explicit `DELIVERY_FEE_PAISE` before enabling COD orders. Set `RETURN_WINDOW_DAYS` only after agreeing a returns policy. `npm run dev` starts the app; `npm test` checks domain rules; `npm run build` checks the production build.
5. Configure equivalent Preview environment variables in Vercel using only your test branch. Never point a public preview at a database containing production identification documents or addresses.

## Flows
- Customers register and verify email. An application includes the shop's manually entered location, phone and email, an owner photo, and an optional GST certificate image. The form must not be used to upload Aadhaar.
- A pending seller can see the application status but cannot publish. The admin can approve, reject with a reason, suspend, or restore approval. Review decisions are audited. Verification files are re-encoded, stripped of photo metadata, and accessible only through a session-protected admin route.
- Approved owners manage only their products and stock. The public catalog displays active products from approved shops. Each cart belongs to one shop.
- COD checkout validates the delivery destination and locks affected stock rows. Order creation, stock changes, cart completion, and the order record are one transaction. Repeated checkout with the same cart returns its existing order.
- Customers and the relevant seller can track their own orders. Stock is restored on a pre-shipment cancellation. Sellers manually record shipment, delivery and cash collection. Return receipt and an out-of-band refund may be recorded; this app does not move money or request delivery from a courier.

## Before public launch
- Configure production email delivery and test sign-up, OTP, password reset and recovery. Confirm the initial admin and restrict that mailbox. Add rate limits, observability and incident alerts appropriate for real traffic.
- Publish approved privacy, data-retention and deletion policies, seller terms, tax/invoicing, and customer delivery/return rules. Decide when admin verification uploads should be deleted; operational deletion and records retention are not automated here.
- Confirm delivery partners, supported PIN codes, COD limits and reconciliation; publish real fees and define out-of-band refunds. No automatic courier, payout or money transfer integration is included.
- Exercise both roles on a protected preview, including cross-account authorization, concurrent checkouts, backups, and recovery. Do not promote to production or solicit live seller documents before those launch checks pass.
