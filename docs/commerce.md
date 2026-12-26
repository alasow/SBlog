# Sarmad commerce

## What is implemented

- Course purchases use current database prices in USD cents. The server recalculates the total and rejects a changed quote.
- All-access purchases grant 30 days. A renewal extends an existing term rather than discarding remaining days.
- Institution licenses cost the configured monthly price per seat. The purchaser can assign or remove seats for registered users in Billing and licenses. A new license term needs its seats assigned again.
- Billing history, receipts, admin pricing, EVC reconciliation and externally completed refund recording are available. Refund recording revokes the associated grants; it does **not** send money back.
- EVC Plus currently uses a **manual merchant reconciliation** flow. A submitted reference is not proof of payment. An admin must check the payer, merchant and exact amount in the merchant account before approving.
- eDahab uses server-side invoice issuance and status checks. The customer approves on their phone; Sarmad never collects a wallet PIN. No real payments were tested in development.

Local plans are **prepaid 30-day renewals**, not automatic recurring debits. Enable automatic renewal only when a future provider supports a customer mandate and its cancellation and failure flows have been implemented.

## Setup

1. Back up the target database. Review and explicitly apply `docs/migrations/20261224_commerce.sql` to that PostgreSQL database. The migration seeds example prices of USD 19 per 30 days and USD 5 per seat per 30 days. Set your real prices under **Admin > Billing and pricing**. Existing course prices are stored in `courses.price` as cents.
2. Configure server-only environment variables in your deployment secret store. Never use `NEXT_PUBLIC_` for these values:
   - `EVC_MERCHANT_NUMBER`: approved merchant number displayed to signed-in buyers for manual transfer.
   - `EDAHAB_API_KEY`, `EDAHAB_API_SECRET`, `EDAHAB_AGENT_CODE`: approved eDahab merchant API credentials and agent code. The eDahab option remains unavailable until all three are set.
   - `COMMERCE_RECONCILE_SECRET`: a long random secret for the reconciliation endpoint.
3. Configure a trusted scheduler to POST to `/api/commerce/reconcile` with `Authorization: Bearer <secret>`. One pending eDahab invoice is checked per call; use a cadence of at least six seconds per shared outbound IP. The database throttles requests across app instances. Buyers can also check their own invoice from billing.
4. Test with provider-approved test accounts or a controlled small payment before launch. Verify amount, payer, merchant settlement, expiry, refund and seat limits. Do not enable a provider until the merchant account and API access are approved.

The old endpoints that marked orders or granted plans without payment verification were removed. **Audit historical `orders`, `course_enrollments` and `user_permissions` before launch**: legacy grants remain accepted for compatibility and may include grants from the old flow. Do not delete records without reconciliation.

## Provider expansion

Server adapters live in `src/payments/` and implement `PaymentGateway`. Add a regional adapter, extend the provider registry and database provider constraint, then implement the provider's verified settlement/notification contract. Keep provider credentials server-side. EVC automatic integration requires the merchant API contract and credentials from Hormuud; do not replace manual approval with a client success flag.

References: [Hormuud merchant accounts](https://hormuud.com/Merchant), [eDahab invoice issuance](https://docs.edahab.net/purchase/), [eDahab invoice status](https://docs.edahab.net/check-invoice/), [eDahab API signing](https://docs.edahab.net/api-introduction/).

## Disposable integration test

Use a fresh local PostgreSQL database named `sarmad_commerce_test` on `127.0.0.1:55439`. Never run the fixture against a real Sarmad database. Apply `tests/commerce-fixture.sql`, then the migration, then `tests/commerce-assertions.sql` using `psql` with `ON_ERROR_STOP=1`. Set `COMMERCE_TEST_DATABASE_URL` to the disposable database URL and run `node tests/commerce.integration.cjs`. The script refuses other hosts, ports and database names and does not contact a payment provider.
