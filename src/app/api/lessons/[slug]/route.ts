// src/app/api/lessons/[slug]/route.ts
import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export const dynamic = 'force-dynamic'; // Ensure dynamic handling

export async function GET(
  request: Request,
  { params }: { params: { slug: string } }
) {
  try {
    // Explicitly await params
    const { slug } = await Promise.resolve(params);

    const filePath = path.join(
      process.cwd(),
      "src",
      "content",
      "lessons",
      `${slug}.mdx`
    );

    if (!fs.existsSync(filePath)) {
      return NextResponse.json(
        { error: "Lesson not found" },
        { status: 404 }
      );
    }

    const content = fs.readFileSync(filePath, "utf-8");
    return NextResponse.json({ slug, content });
    
  } catch (error) {
    console.error("Error fetching lesson:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}