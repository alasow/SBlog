import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { hashPassword } from "@/lib/password";
import { createEmailVerificationToken, EMAIL_VERIFICATION_MINUTES } from "@/lib/email-verification";
import { sendVerificationEmail } from "@/lib/mail";
import { validateMobile } from "@/lib/phone-validation";

type SignupPayload = {
  fullname?: string;
  countryCode?: string;
  mobile?: string;
  email?: string;
  password?: string;
};

function normalizeMobile(countryCode: string, mobile: string) {
  return `${countryCode}${mobile.replace(/\D/g, "")}`;
}

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as SignupPayload;
    const fullname = payload.fullname?.trim() ?? "";
    const countryCode = payload.countryCode?.trim() ?? "";
    const mobileDigits = payload.mobile?.replace(/\D/g, "") ?? "";
    const email = payload.email?.trim().toLowerCase() ?? "";
    const password = payload.password ?? "";

    if (fullname.length < 3) {
      return NextResponse.json({ error: "Full name must be at least 3 characters." }, { status: 400 });
    }

    if (!/^\+\d{1,4}$/.test(countryCode)) {
      return NextResponse.json({ error: "Select a valid country prefix." }, { status: 400 });
    }

    const mobileValidation = validateMobile(countryCode, mobileDigits);
    if (!mobileValidation.ok) {
      return NextResponse.json({ error: mobileValidation.error }, { status: 400 });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
    }

    if (password.length < 8) {
      return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });
    }

    const existing = await pool.query<{ id: string; email_verified: boolean }>(
      "SELECT id, email_verified FROM users WHERE email = $1",
      [email],
    );
    if (existing.rows[0]?.email_verified) {
      return NextResponse.json({ error: "An account already exists for this email." }, { status: 409 });
    }

    const roleRes = await pool.query<{ id: number }>("SELECT id FROM roles WHERE name = 'student'");
    const roleId = roleRes.rows[0]?.id;
    if (!roleId) {
      return NextResponse.json({ error: "Default student role was not found." }, { status: 500 });
    }

    const passwordHash = await hashPassword(password);
    const verification = createEmailVerificationToken();
    const mobile = normalizeMobile(countryCode, mobileValidation.digits);

    if (existing.rows[0]) {
      await pool.query(
        `
        UPDATE users
        SET password_hash = $1,
            role_id = $2,
            fullname = $3,
            mobile = $4,
            email_verified = false,
            email_verification_token = $5,
            email_verification_expires = $6
        WHERE email = $7
        `,
        [passwordHash, roleId, fullname, mobile, verification.tokenHash, verification.expiresAt, email],
      );
    } else {
      await pool.query(
        `
        INSERT INTO users (
          email,
          password_hash,
          role_id,
          fullname,
          mobile,
          email_verified,
          email_verification_token,
          email_verification_expires
        )
        VALUES ($1, $2, $3, $4, $5, false, $6, $7)
        `,
        [email, passwordHash, roleId, fullname, mobile, verification.tokenHash, verification.expiresAt],
      );
    }

    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL ?? process.env.NEXTAUTH_URL ?? "http://localhost:3000";
    const verifyUrl = `${baseUrl}/verify-email?token=${verification.token}`;
    await sendVerificationEmail({
      to: email,
      fullname,
      verifyUrl,
      expiresInMinutes: EMAIL_VERIFICATION_MINUTES,
    });

    return NextResponse.json({ ok: true, message: "Verification email sent." });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to create account." },
      { status: 500 },
    );
  }
}
