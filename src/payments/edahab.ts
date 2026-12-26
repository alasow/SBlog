import { createHash } from "crypto";
import { pool } from "@/lib/db";
import { CommerceError, type PaymentGateway } from "@/payments/providers";

async function request(endpoint: "Issueinvoice" | "CheckInvoiceStatus", fields: Record<string, unknown>) {
  // Coordinate the provider's per-IP rate limit across application instances.
  const throttle = await pool.query(`INSERT INTO commerce_provider_throttle (provider, last_request_at) VALUES ('edahab', NOW())
    ON CONFLICT (provider) DO UPDATE SET last_request_at = NOW()
    WHERE commerce_provider_throttle.last_request_at < NOW() - INTERVAL '6 seconds' RETURNING provider`);
  if (!throttle.rowCount) throw new CommerceError("Please wait a few seconds before checking eDahab again.", 429);
  const key = process.env.EDAHAB_API_KEY;
  const secret = process.env.EDAHAB_API_SECRET;
  if (!key || !secret) throw new CommerceError("eDahab is not configured.", 503);
  const body = JSON.stringify({ apiKey: key, ...fields });
  const hash = createHash("sha256").update(body + secret).digest("hex");
  const response = await fetch(`https://edahab.net/api/api/${endpoint}?hash=${hash}`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body, signal: AbortSignal.timeout(20000), cache: "no-store",
  });
  if (!response.ok) throw new CommerceError("eDahab is unavailable. Contact support before retrying payment.", 502);
  return await response.json() as { InvoiceStatus?: string; invoiceId?: string; StatusCode?: number };
}

export const edahabGateway: PaymentGateway = {
  mode: "push",
  configured: () => Boolean(process.env.EDAHAB_API_KEY && process.env.EDAHAB_API_SECRET && process.env.EDAHAB_AGENT_CODE),
  async issue({ amountCents, currency, phone }) {
    if (!/^\d{9,15}$/.test(phone)) throw new CommerceError("Enter a valid eDahab phone number.");
    const result = await request("Issueinvoice", { edahabNumber: phone, amount: amountCents / 100, agentCode: process.env.EDAHAB_AGENT_CODE, currency });
    if (!result.invoiceId || ![0, 1].includes(Number(result.StatusCode))) throw new CommerceError("eDahab could not issue an invoice. Contact support before retrying.", 502);
    return { reference: result.invoiceId, paid: result.StatusCode === 0 && result.InvoiceStatus === "Paid" };
  },
  async check(reference) {
    const result = await request("CheckInvoiceStatus", { invoiceId: reference });
    if (result.invoiceId !== reference) throw new CommerceError("Unexpected eDahab invoice response.", 502);
    return result.StatusCode === 0 && result.InvoiceStatus === "Paid";
  },
};
