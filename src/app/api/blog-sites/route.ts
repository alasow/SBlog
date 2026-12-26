import { NextResponse } from "next/server";
import { auth } from "@/lib/auth-helper";
import { canRequestBlogSite, validBlogSiteSlug } from "@/lib/blog-site-policy";
import { listBlogSites, requestBlogSite, reviewBlogSite } from "@/lib/server/blogSiteStore";

export async function GET() {
  const session = await auth();
  if (!session || (session.user.role !== "admin" && !canRequestBlogSite(session.user.role))) return NextResponse.json({ error: "Access denied." }, { status: 403 });
  try {
    return NextResponse.json({ sites: await listBlogSites(session.user.role === "admin" ? undefined : session.user.id) });
  } catch { return NextResponse.json({ error: "Could not load blog sites." }, { status: 500 }); }
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session || !canRequestBlogSite(session.user.role)) return NextResponse.json({ error: "Teacher or blogger access required." }, { status: 403 });
  try {
    const body = await request.json();
    const slug = typeof body.slug === "string" ? body.slug.trim().toLowerCase() : "";
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const description = typeof body.description === "string" ? body.description.trim() : "";
    if (!validBlogSiteSlug(slug) || title.length < 3 || title.length > 100 || description.length < 20 || description.length > 500) {
      return NextResponse.json({ error: "Use an available 3-63 character site name, a 3-100 character title and a 20-500 character description." }, { status: 400 });
    }
    const site = await requestBlogSite(session.user.id, slug, title, description);
    if (!site) return NextResponse.json({ error: "Your request is already pending or approved." }, { status: 409 });
    return NextResponse.json({ site });
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "23505") return NextResponse.json({ error: "That site name is already reserved." }, { status: 409 });
    return NextResponse.json({ error: "Could not submit your request." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const session = await auth();
  if (!session || session.user.role !== "admin") return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
  try {
    const body = await request.json();
    const note = typeof body.note === "string" ? body.note.trim() : "";
    if (typeof body.id !== "string" || !["approved", "changes_requested"].includes(body.decision) || note.length > 2000 || (body.decision === "changes_requested" && !note)) {
      return NextResponse.json({ error: "Choose a decision and provide feedback for requested changes." }, { status: 400 });
    }
    const updated = await reviewBlogSite(body.id, session.user.id, body.decision, note);
    if (!updated) return NextResponse.json({ error: "This request is no longer pending." }, { status: 409 });
    return NextResponse.json({ ok: true });
  } catch { return NextResponse.json({ error: "Could not review the request." }, { status: 500 }); }
}
