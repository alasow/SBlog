import { grantPlanToUser } from "@/lib/grant-plan";

export async function POST(req: Request) {
  const payload = await req.json();

  if (payload.status !== "success") {
    return Response.json({ ok: false });
  }

  await grantPlanToUser({
    userId: payload.userId,
    planCode: payload.planCode,
  });

  return Response.json({ ok: true });
}
