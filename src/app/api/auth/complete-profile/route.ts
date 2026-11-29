import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import { pool } from "@/lib/db";
import { validateMobile } from "@/lib/phone-validation";

type CompleteProfilePayload = {
  fullname?: string;
  countryCode?: string;
  mobile?: string;
};

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const payload = (await request.json()) as CompleteProfilePayload;
  const fullname = payload.fullname?.trim() ?? "";
  const countryCode = payload.countryCode?.trim() ?? "";
  const mobile = payload.mobile ?? "";

  if (fullname.length < 3) {
    return NextResponse.json({ error: "Full name must be at least 3 characters." }, { status: 400 });
  }

  if (!/^\+\d{1,4}$/.test(countryCode)) {
    return NextResponse.json({ error: "Select a valid country prefix." }, { status: 400 });
  }

  const mobileValidation = validateMobile(countryCode, mobile);
  if (!mobileValidation.ok) {
    return NextResponse.json({ error: mobileValidation.error }, { status: 400 });
  }

  await pool.query(
    `
    UPDATE users
    SET fullname = $1,
        mobile = $2
    WHERE id = $3
    `,
    [fullname, `${countryCode}${mobileValidation.digits}`, session.user.id],
  );

  return NextResponse.json({ ok: true });
}
