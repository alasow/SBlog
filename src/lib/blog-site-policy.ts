const reserved = new Set(["www", "www2", "admin", "api", "app", "auth", "mail", "smtp", "ftp", "cdn", "static", "assets", "status", "support", "docs", "blog", "sarmad", "_acme-challenge"]);

export function validBlogSiteSlug(value: string) {
  return value.length >= 3 && value.length <= 63 && /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(value) && !reserved.has(value);
}

export function blogSiteFromHost(host: string | null) {
  const match = host?.toLowerCase().match(/^([a-z0-9-]+)\.sarmad\.so(?::\d+)?$/);
  return match && validBlogSiteSlug(match[1]) ? match[1] : null;
}

export function canRequestBlogSite(role: string | undefined) {
  return role === "teacher" || role === "blogger";
}

export type BlogSite = {
  id: string;
  slug: string;
  title: string;
  description: string;
  ownerId: string;
  ownerName: string;
  status: "pending" | "approved" | "changes_requested";
  reviewNote?: string;
  reviewedAt?: string;
  createdAt: string;
  updatedAt: string;
};
