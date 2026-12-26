import { NextResponse } from "next/server";
import { CommerceError } from "@/lib/server/commerce";

export function commerceError(error: unknown) {
  if (error instanceof CommerceError) return NextResponse.json({ error: error.message }, { status: error.status });
  console.error("Commerce request failed", error);
  return NextResponse.json({ error: "Billing is unavailable. Please contact support." }, { status: 503 });
}

export function validOrderId(id: unknown): id is string {
  return typeof id === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
}
