import { defineDocumentType, makeSource } from "contentlayer/source-files";

export const Lesson = defineDocumentType(() => ({
  name: "Lesson",
  filePathPattern: `lessons/**/*.mdx`,
  contentType: "mdx",
  fields: {
    title: { type: "string", required: true },
    description: { type: "string", required: false },
    category_id: { type: "string", required: true },
    group: { type: "string", required: true },
  },
  computedFields: {
    slug: {
      type: "string",
      resolve: (doc) => doc._raw.sourceFileName.replace(/\.mdx$/, ""),
    },
  },
}));

export default makeSource({
  contentDirPath: "content",
  documentTypes: [Lesson],
});
