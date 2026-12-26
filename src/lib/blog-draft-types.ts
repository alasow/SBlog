export type BlogDraftStatus = "draft" | "submitted" | "changes_requested" | "published";

export type BlogReviewEvent = {
  id: number;
  action: "submitted" | "changes_requested" | "scheduled" | "schedule_cancelled" | "published" | "unpublished" | "edited";
  note?: string;
  actorLabel: string;
  createdAt: string;
};

export type BlogDraft = {
  id: string;
  siteId?: string;
  title: string;
  slug: string;
  category: string;
  summary: string;
  coverImageUrl?: string;
  content: string;
  status: BlogDraftStatus;
  authorName: string;
  reviewNote?: string;
  ownerEmail: string;
  createdAt: string;
  updatedAt: string;
  submittedAt?: string;
  publishedAt?: string;
  scheduledAt?: string;
  unpublishedAt?: string;
  reviews?: BlogReviewEvent[];
};
