import test from "node:test";
import assert from "node:assert/strict";
import { canEditBlogDraft, canReadBlogDraft, canReviewBlogDraft, canTeacherUpdateBlogDraft, isPublicBlogPost } from "../src/lib/blog-workflow-policy.ts";
import { youtubeEmbedUrl } from "../src/lib/blog-embeds.ts";

test("teachers can read and edit only drafts they own", () => {
  assert.equal(canReadBlogDraft("teacher", "author@example.test", "author@example.test"), true);
  assert.equal(canEditBlogDraft("teacher", "Author@example.test", "author@example.test"), true);
  assert.equal(canReadBlogDraft("teacher", "other@example.test", "author@example.test"), false);
  assert.equal(canEditBlogDraft("teacher", null, ""), false);
});

test("only administrators can review editorial submissions", () => {
  assert.equal(canReviewBlogDraft("admin"), true);
  assert.equal(canReviewBlogDraft("teacher"), false);
  assert.equal(canReviewBlogDraft(undefined), false);
});

test("authors can revise feedback-returned drafts and resubmit them", () => {
  assert.equal(canTeacherUpdateBlogDraft("changes_requested"), true);
  assert.equal(canTeacherUpdateBlogDraft("draft"), true);
  assert.equal(canTeacherUpdateBlogDraft("submitted"), false);
  assert.equal(canTeacherUpdateBlogDraft("published"), false);
});

test("only published articles are eligible for public discovery", () => {
  assert.equal(isPublicBlogPost({ status: "published" }), true);
  assert.equal(isPublicBlogPost({ status: "submitted" }), false);
  assert.equal(isPublicBlogPost({ status: "changes_requested" }), false);
  assert.equal(isPublicBlogPost({ status: "draft" }), false);
});

test("video embeds accept YouTube URLs and reject unrelated hosts", () => {
  assert.equal(youtubeEmbedUrl("https://www.youtube.com/watch?v=aircAruvnKk"), "https://www.youtube-nocookie.com/embed/aircAruvnKk");
  assert.equal(youtubeEmbedUrl("https://youtu.be/aircAruvnKk"), "https://www.youtube-nocookie.com/embed/aircAruvnKk");
  assert.equal(youtubeEmbedUrl("https://example.com/watch?v=aircAruvnKk"), null);
});
