import type { PaymentGateway } from "@/payments/providers";

// Until a merchant API contract is supplied, payments require merchant-account reconciliation.
export const evcGateway: PaymentGateway = {
  mode: "manual",
  configured: () => Boolean(process.env.EVC_MERCHANT_NUMBER),
};
