import { NextResponse } from "next/server";
import { auth } from "@/lib/auth-helper";
import { addFeedback, inboxFeedback, publicFeedback, updateFeedback } from "@/lib/server/blogFeedbackStore";

export async function GET(request: Request) {
  const session = await auth();
  const params = new URL(request.url).searchParams;
  try {
    if (params.get("inbox") === "1") {
      if (!session || !["admin", "teacher", "blogger"].includes(session.user.role)) return NextResponse.json({ error: "Access denied." }, { status: 403 });
      return NextResponse.json(await inboxFeedback(session.user.role === "admin", session.user.email), { headers: { "Cache-Control": "no-store" } });
    }
    const result = await publicFeedback(params.get("slug") ?? "", session?.user.id);
    return result ? NextResponse.json({ ...result, signedIn: Boolean(session) }) : NextResponse.json({ error: "Article not found." }, { status: 404 });
  } catch { return NextResponse.json({ error: "Feedback is unavailable. Please retry." }, { status: 503 }); }
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Sign in to comment or react." }, { status: 401 });
  try {
    const body = await request.json();
    const slug = typeof body.slug === "string" ? body.slug : "";
    const message = typeof body.message === "string" ? body.message.trim() : undefined;
    const reaction = typeof body.reaction === "string" ? body.reaction : undefined;
    if (!slug || (!message && !reaction) || (message && message.length > 1200) || (reaction && !["helpful", "needs-work"].includes(reaction))) return NextResponse.json({ error: "Invalid feedback." }, { status: 400 });
    const ok = await addFeedback(slug, session.user.id, session.user.fullname?.trim() || "Sarmad reader", message, reaction);
    return ok ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "Article not found." }, { status: 404 });
  } catch { return NextResponse.json({ error: "Could not save feedback." }, { status: 503 }); }
}

export async function PATCH(request: Request) {
  const session = await auth();
  if (!session || !["admin", "teacher", "blogger"].includes(session.user.role)) return NextResponse.json({ error: "Access denied." }, { status: 403 });
  try {
    const body = await request.json();
    const reply = typeof body.reply === "string" ? body.reply.trim() : "";
    if (typeof body.id !== "string" || !["read", "reply", "hide", "restore"].includes(body.action) || (body.action === "reply" && (!reply || reply.length > 1200))) return NextResponse.json({ error: "Invalid action." }, { status: 400 });
    const ok = await updateFeedback(body.id, session.user.role === "admin", session.user.email, body.action, reply);
    return ok ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "Comment not found or access denied." }, { status: 403 });
  } catch { return NextResponse.json({ error: "Could not update feedback." }, { status: 503 }); }
}
