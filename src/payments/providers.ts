export type PaymentProvider = "evc" | "stripe" | "paypal";

export type PaymentInitResponse = {
  redirectUrl?: string;
  referenceId: string;
};

export interface PaymentGateway {
  initPayment(params: {
    userId: string;
    planCode: string;
    amount: number;
  }): Promise<PaymentInitResponse>;

  verifyPayment(referenceId: string): Promise<boolean>;
}
