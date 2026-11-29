import { NextResponse } from "next/server";
import { auth } from "@/lib/auth-helper";
import { grantPlanToUser } from "@/lib/grant-plan";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { planCode } = await req.json();
  if (!planCode) {
    return NextResponse.json({ error: "Plan is required" }, { status: 400 });
  }

  const result = await grantPlanToUser({
    userId: session.user.id,
    planCode,
  });

  if (!result.ok) {
    return NextResponse.json({ error: result.message }, { status: 404 });
  }

  return NextResponse.json({ success: true, granted: result.granted });
}
