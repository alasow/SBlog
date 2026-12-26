import type { BlogDraft, BlogDraftStatus } from "@/lib/blog-draft-types";

export type BlogActorRole = "admin" | "teacher" | string | undefined;

export function canReadBlogDraft(role: BlogActorRole, actorEmail: string | null | undefined, ownerEmail: string) {
  if (role === "admin") return true;
  return (role === "teacher" || role === "blogger") && Boolean(actorEmail) && actorEmail?.toLowerCase() === ownerEmail.toLowerCase();
}

export function canEditBlogDraft(role: BlogActorRole, actorEmail: string | null | undefined, ownerEmail: string) {
  return (role === "teacher" || role === "blogger") && Boolean(actorEmail) && actorEmail?.toLowerCase() === ownerEmail.toLowerCase();
}

export function canReviewBlogDraft(role: BlogActorRole) {
  return role === "admin";
}

export function canTeacherUpdateBlogDraft(status: BlogDraftStatus | undefined) {
  return status !== "submitted" && status !== "published";
}

export function isPublicBlogPost(draft: Pick<BlogDraft, "status">) {
  return draft.status === "published";
}
