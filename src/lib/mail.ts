import nodemailer from "nodemailer";

type VerificationEmailParams = {
  to: string;
  fullname: string;
  verifyUrl: string;
  expiresInMinutes: number;
};

export async function sendVerificationEmail(params: VerificationEmailParams) {
  const { to, fullname, verifyUrl, expiresInMinutes } = params;
  const host = process.env.SMTP_HOST ?? process.env.EMAIL_HOST;
  const port = Number(process.env.SMTP_PORT ?? process.env.EMAIL_PORT ?? 587);
  const user = process.env.SMTP_USER ?? process.env.EMAIL_USER;
  const pass = process.env.SMTP_PASS ?? process.env.EMAIL_PASSWORD;
  const from = process.env.SMTP_FROM ?? process.env.EMAIL_FROM ?? "Sarmad <no-reply@sarmad.com>";
  const secure = (process.env.SMTP_SECURE ?? process.env.EMAIL_SECURE) === "true";
  const ignoreTLS = (process.env.SMTP_IGNORE_TLS ?? process.env.EMAIL_IGNORE_TLS) === "true";

  if (!host || !user || !pass) {
    console.log("Sarmad verification email fallback:", {
      to,
      verifyUrl,
      expiresInMinutes,
    });
    return;
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    ignoreTLS,
    auth: { user, pass },
  });

  await transporter.sendMail({
    from,
    to,
    subject: "Verify your Sarmad account",
    text: `Hi ${fullname}, verify your Sarmad account within ${expiresInMinutes} minutes: ${verifyUrl}`,
    html: `
      <div style="font-family:Arial,sans-serif;line-height:1.6;color:#0f172a">
        <h2>Verify your Sarmad account</h2>
        <p>Hi ${escapeHtml(fullname)},</p>
        <p>Confirm this email address to activate your Sarmad account. This link expires in ${expiresInMinutes} minutes.</p>
        <p>
          <a href="${verifyUrl}" style="display:inline-block;background:#2563eb;color:#fff;padding:12px 18px;border-radius:10px;text-decoration:none;font-weight:700">
            Verify Email
          </a>
        </p>
        <p>If the button does not work, open this link:</p>
        <p>${verifyUrl}</p>
      </div>
    `,
  });
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
