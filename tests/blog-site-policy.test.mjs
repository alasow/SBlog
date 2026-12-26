import test from "node:test";
import assert from "node:assert/strict";
import { blogSiteFromHost, canRequestBlogSite, validBlogSiteSlug } from "../src/lib/blog-site-policy.ts";
import { canEditBlogDraft, canReadBlogDraft, canReviewBlogDraft } from "../src/lib/blog-workflow-policy.ts";

test("only valid single-label Sarmad blog hosts resolve", () => {
  assert.equal(blogSiteFromHost("learning-notes.sarmad.so"), "learning-notes");
  for (const host of ["sarmad.so", "www.sarmad.so", "api.sarmad.so", "a.b.sarmad.so", "x.sarmad.so.example.org"]) assert.equal(blogSiteFromHost(host), null);
  assert.equal(validBlogSiteSlug("-invalid"), false);
});

test("bloggers own their drafts but cannot review them", () => {
  assert.equal(canRequestBlogSite("blogger"), true);
  assert.equal(canRequestBlogSite("student"), false);
  assert.equal(canEditBlogDraft("blogger", "a@example.test", "a@example.test"), true);
  assert.equal(canReadBlogDraft("blogger", "b@example.test", "a@example.test"), false);
  assert.equal(canReviewBlogDraft("blogger"), false);
});
