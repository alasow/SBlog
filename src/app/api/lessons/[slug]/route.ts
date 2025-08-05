// src/app/api/lessons/[slug]/route.ts
import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { remark } from "remark";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import remarkRehype from "remark-rehype";
import rehypeHighlight from "rehype-highlight";
import rehypeStringify from "rehype-stringify";
import { NextResponse } from "next/server";

export const dynamic = 'force-dynamic'; // Ensure dynamic handling

export async function GET(
  request: Request,
  { params }: { params: { slug: string } }
) {
  try {
    // Explicitly await the params
    const { slug } = await Promise.resolve(params);
    
    const lessonsDir = path.join(process.cwd(), "src", "content", "lessons");
    const filePath = path.join(lessonsDir, `${slug}.mdx`);

    if (!fs.existsSync(filePath)) {
      return NextResponse.json(
        { error: "Lesson not found" },
        { status: 404 }
      );
    }

    const rawFile = fs.readFileSync(filePath, "utf-8");
    const { data, content } = matter(rawFile);

    const result = await remark()
      .use(remarkParse)
      .use(remarkGfm)
      .use(remarkRehype)
      .use(rehypeHighlight)
      .use(rehypeStringify)
      .process(content);

    return NextResponse.json({
      slug,
      title: data.title || slug,
      content: result.toString(),
    });

  } catch (error) {
    console.error("Error processing lesson:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}