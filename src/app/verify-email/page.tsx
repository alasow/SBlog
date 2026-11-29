import Link from "next/link";
import { CheckCircle2, XCircle } from "lucide-react";
import { pool } from "@/lib/db";
import { hashEmailVerificationToken } from "@/lib/email-verification";

type VerifyEmailPageProps = {
  searchParams: Promise<{
    token?: string;
  }>;
};

export default async function VerifyEmailPage({ searchParams }: VerifyEmailPageProps) {
  const { token } = await searchParams;
  const result = await verifyToken(token);

  return (
    <div className="flex min-h-[calc(100vh-56px)] items-center justify-center bg-[#f8faff] px-4 py-8">
      <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xl shadow-slate-200/70">
        <div className={`mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full ${result.ok ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-600"}`}>
          {result.ok ? <CheckCircle2 className="h-7 w-7" /> : <XCircle className="h-7 w-7" />}
        </div>
        <h1 className="text-2xl font-black text-slate-950">{result.title}</h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">{result.message}</p>
        <Link href="/login" className="mt-6 inline-flex rounded-xl bg-blue-600 px-5 py-3 text-sm font-black text-white hover:bg-blue-700">
          Go to login
        </Link>
      </section>
    </div>
  );
}

async function verifyToken(token?: string) {
  if (!token) {
    return {
      ok: false,
      title: "Verification link missing",
      message: "The verification link is incomplete. Please request a new Sarmad account verification email.",
    };
  }

  const tokenHash = hashEmailVerificationToken(token);
  const found = await pool.query<{
    id: string;
    email_verified: boolean;
    email_verification_expires: Date | null;
  }>(
    `
    SELECT id, email_verified, email_verification_expires
    FROM users
    WHERE email_verification_token = $1
    `,
    [tokenHash],
  );
  const user = found.rows[0];

  if (!user) {
    return {
      ok: false,
      title: "Verification link invalid",
      message: "This verification link is invalid. Please request a new Sarmad account verification email.",
    };
  }

  if (user.email_verified) {
    return {
      ok: true,
      title: "Email already verified",
      message: "Your Sarmad account is already active. You can sign in with your email and password.",
    };
  }

  if (!user.email_verification_expires || user.email_verification_expires.getTime() <= Date.now()) {
    return {
      ok: false,
      title: "Verification link expired",
      message: "This verification link expired. For testing it expires after 3 minutes.",
    };
  }

  await pool.query(
    `
    UPDATE users
    SET email_verified = true
    WHERE id = $1
    `,
    [user.id],
  );

  return {
    ok: true,
    title: "Email verified",
    message: "Your Sarmad account is active. You can now sign in with your email and password.",
  };
}
