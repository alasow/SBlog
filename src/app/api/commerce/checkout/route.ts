import { NextResponse } from "next/server";
import { auth } from "@/lib/auth-helper";
import { CommerceError, createOrder, issueEdahab } from "@/lib/server/commerce";
import { commerceError, validOrderId } from "@/lib/server/commerce-http";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Sign in to continue." }, { status: 401 });
  try {
    const input = await request.json();
    if (!validOrderId(input.requestKey)) throw new CommerceError("Invalid checkout request key.");
    const phone = String(input.phone ?? "").replace(/^\+/, "").trim();
    if (input.provider === "edahab" && !/^\d{9,15}$/.test(phone)) throw new CommerceError("Enter a valid eDahab phone number.");
    const { order, created } = await createOrder(session.user.id, input);
    if (created && order.provider === "edahab") {
      try { await issueEdahab(order, phone); }
      catch (error) {
        console.error("eDahab invoice initiation requires review", order.id, error);
        return NextResponse.json({ orderId: order.id, warning: "Invoice could not be confirmed. Check your billing history or contact support before paying again." }, { status: 202 });
      }
    }
    return NextResponse.json({ orderId: order.id });
  } catch (error) { return commerceError(error); }
}
