import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import type { BlogDraft, BlogDraftStatus } from "@/lib/blog-draft-types";
import { canEditBlogDraft, canReadBlogDraft, canReviewBlogDraft, canTeacherUpdateBlogDraft } from "@/lib/blog-workflow-policy";
import { listBlogDrafts, reviewBlogDraft, saveBlogDraft } from "@/lib/server/blogDraftStore";
import { listBlogSites } from "@/lib/server/blogSiteStore";

async function currentSession() {
  const session = await getServerSession(authOptions);
  if (!session || !["admin", "teacher", "blogger"].includes(session.user.role ?? "")) return null;
  return session;
}

function publicDraft(draft: BlogDraft) {
  const safeDraft = { ...draft } as Partial<BlogDraft>;
  delete safeDraft.ownerEmail;
  return safeDraft as Omit<BlogDraft, "ownerEmail">;
}

export async function GET() {
  const session = await currentSession();
  if (!session) return NextResponse.json({ error: "Teacher or admin access required." }, { status: 403 });

  try {
    const drafts = await listBlogDrafts();
    const visible = drafts.filter((draft) => canReadBlogDraft(session.user.role, session.user.email, draft.ownerEmail));
    return NextResponse.json({ drafts: visible.map(publicDraft) });
  } catch {
    return NextResponse.json({ error: "Could not load blog drafts." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = await currentSession();
  if (!session) return NextResponse.json({ error: "Teacher or admin access required." }, { status: 403 });

  try {
    const body = await request.json() as Partial<BlogDraft> & { action?: "save" | "submit" };
    if (session.user.role !== "teacher" && session.user.role !== "blogger") return NextResponse.json({ error: "Use the review queue to manage article status." }, { status: 403 });
    const title = body.title?.trim() ?? "";
    const slug = body.slug?.trim() ?? "";
    const coverImageUrl = body.coverImageUrl?.trim() || undefined;
    if (!title || !slug || !body.content?.trim()) {
      return NextResponse.json({ error: "Title, URL slug, and article content are required." }, { status: 400 });
    }
    if (coverImageUrl && coverImageUrl.length > 2048) return NextResponse.json({ error: "Cover image URL is too long." }, { status: 400 });
    if (coverImageUrl && !coverImageUrl.startsWith("/") && !/^https?:\/\//i.test(coverImageUrl)) {
      return NextResponse.json({ error: "Cover images must use an http(s) URL or a local path." }, { status: 400 });
    }
    if (coverImageUrl?.startsWith("//")) return NextResponse.json({ error: "Enter a complete https:// image URL or local path." }, { status: 400 });
    if (coverImageUrl && /^https?:\/\//i.test(coverImageUrl)) {
      try {
        if (!["http:", "https:"].includes(new URL(coverImageUrl).protocol)) throw new Error();
      } catch {
        return NextResponse.json({ error: "Enter a valid http(s) image URL." }, { status: 400 });
      }
    }

    const drafts = await listBlogDrafts();
    const existing = body.id ? drafts.find((draft) => draft.id === body.id) : undefined;
    if (body.id && !existing) return NextResponse.json({ error: "Draft not found." }, { status: 404 });
    const site = (await listBlogSites(session.user.id)).find((item) => item.status === "approved");
    if (session.user.role === "blogger" && !site) return NextResponse.json({ error: "Your blog site must be approved first." }, { status: 403 });
    if (existing && !canEditBlogDraft(session.user.role, session.user.email, existing.ownerEmail)) {
      return NextResponse.json({ error: "This draft belongs to another author." }, { status: 403 });
    }
    if (!canTeacherUpdateBlogDraft(existing?.status)) {
      const message = existing?.status === "published" ? "Published articles cannot be edited in Blog Studio." : "This article is under review. Wait for an editor response before changing it.";
      return NextResponse.json({ error: message }, { status: 409 });
    }
    const normalizedSlug = slug.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    if (!normalizedSlug) return NextResponse.json({ error: "Enter a valid URL slug." }, { status: 400 });
    const collision = drafts.find((draft) => draft.slug === normalizedSlug && draft.id !== existing?.id);
    if (collision) return NextResponse.json({ error: "That URL slug is already used by another draft." }, { status: 409 });

    const now = new Date().toISOString();
    const status: BlogDraftStatus = body.action === "submit" ? "submitted" : existing?.status === "changes_requested" ? "changes_requested" : "draft";
    const saved: BlogDraft = {
      id: existing?.id ?? crypto.randomUUID(),
      siteId: existing?.siteId ?? site?.id,
      title,
      slug: normalizedSlug,
      category: body.category?.trim() || "General",
      summary: body.summary?.trim() ?? "",
      coverImageUrl,
      content: body.content,
      status,
      authorName: existing?.authorName || session.user.fullname?.trim() || session.user.email || "Sarmad Contributor",
      reviewNote: body.action === "submit" ? undefined : existing?.reviewNote,
      ownerEmail: existing?.ownerEmail ?? session.user.email ?? "",
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
      submittedAt: status === "submitted" ? now : existing?.submittedAt,
    };
    const submittedBy = body.action === "submit" ? session.user.fullname?.trim() || "Sarmad Contributor" : undefined;
    const persisted = await saveBlogDraft(saved, submittedBy);
    const responseDraft = body.action === "submit" ? (await listBlogDrafts()).find((draft) => draft.id === persisted.id) ?? persisted : persisted;
    return NextResponse.json({ draft: publicDraft(responseDraft) });
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "23505") {
      return NextResponse.json({ error: "That URL slug is already used by another article." }, { status: 409 });
    }
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not save the blog draft." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const session = await currentSession();
  if (!session || !canReviewBlogDraft(session.user.role)) return NextResponse.json({ error: "Administrator access required." }, { status: 403 });

  try {
    const body = await request.json() as { id?: string; action?: "publish" | "request_changes" | "schedule" | "cancel_schedule" | "unpublish" | "edit"; reviewNote?: string; scheduledAt?: string; edit?: Partial<BlogDraft> };
    if (!body.id || !body.action || !["publish", "request_changes", "schedule", "cancel_schedule", "unpublish", "edit"].includes(body.action)) {
      return NextResponse.json({ error: "A draft and valid review action are required." }, { status: 400 });
    }
    if (["request_changes", "unpublish"].includes(body.action) && !body.reviewNote?.trim()) {
      return NextResponse.json({ error: "Add a short note explaining this editorial action." }, { status: 400 });
    }
    let scheduledAt: string | undefined;
    if (body.action === "schedule") {
      const scheduledDate = body.scheduledAt ? new Date(body.scheduledAt) : null;
      if (!scheduledDate || Number.isNaN(scheduledDate.getTime()) || scheduledDate.getTime() <= Date.now()) {
        return NextResponse.json({ error: "Choose a future publish date and time." }, { status: 400 });
      }
      scheduledAt = scheduledDate.toISOString();
    }
    let edit: NonNullable<Parameters<typeof reviewBlogDraft>[3]>["edit"];
    if (body.action === "edit") {
      const title = body.edit?.title?.trim() ?? "";
      const slug = body.edit?.slug?.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") ?? "";
      if (!title || !slug || !body.edit?.content?.trim()) return NextResponse.json({ error: "Edited articles need a title, URL slug, and content." }, { status: 400 });
      const coverImageUrl = body.edit.coverImageUrl?.trim() || undefined;
      if (coverImageUrl && !coverImageUrl.startsWith("/") && !/^https?:\/\//i.test(coverImageUrl)) return NextResponse.json({ error: "Cover images must use an http(s) URL or a local path." }, { status: 400 });
      if (coverImageUrl?.startsWith("//")) return NextResponse.json({ error: "Enter a complete https:// image URL or local path." }, { status: 400 });
      if (coverImageUrl && /^https?:\/\//i.test(coverImageUrl)) {
        try { if (!["http:", "https:"].includes(new URL(coverImageUrl).protocol)) throw new Error(); }
        catch { return NextResponse.json({ error: "Enter a valid http(s) image URL." }, { status: 400 }); }
      }
      edit = { title, slug, category: body.edit.category?.trim() || "General", summary: body.edit.summary?.trim() ?? "", content: body.edit.content, coverImageUrl };
    }
    const actorLabel = session.user.fullname?.trim() || "Sarmad Editorial Team";
    const updated = await reviewBlogDraft(body.id, body.action, actorLabel, { note: body.reviewNote, scheduledAt, edit });
    if (!updated) {
      const exists = (await listBlogDrafts()).some((draft) => draft.id === body.id);
      return NextResponse.json({ error: exists ? "Only submitted articles can be reviewed." : "Draft not found." }, { status: exists ? 409 : 404 });
    }
    return NextResponse.json({ draft: publicDraft(updated) });
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "23505") {
      return NextResponse.json({ error: "That URL slug is already used by another article." }, { status: 409 });
    }
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not update the review." }, { status: 500 });
  }
}
