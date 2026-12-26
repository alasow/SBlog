export type PaymentProvider = "evc" | "edahab";

export class CommerceError extends Error {
  constructor(message: string, public status = 400) { super(message); }
}

// New regional gateways implement this server-side contract. Never trust a browser success flag.
export interface PaymentGateway {
  mode: "manual" | "push";
  configured(): boolean;
  issue?(input: { amountCents: number; currency: string; phone: string }): Promise<{ reference: string; paid: boolean }>;
  check?(reference: string): Promise<boolean>;
}
