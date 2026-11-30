// src/app/api/translate/route.ts
import { NextResponse } from "next/server";
import OpenAI from "openai";

export async function POST(req: Request) {
  try {
    const { text, targetLang } = await req.json();

    if (!text || !targetLang) {
      return NextResponse.json({ error: "Missing text or targetLang" }, { status: 400 });
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "Translation service is not configured" },
        { status: 503 },
      );
    }
    const openai = new OpenAI({ apiKey });

    // Call GPT model for translation
    const completion = await openai.chat.completions.create({
      model: "gpt-5", // cheaper + fast
      messages: [
        { role: "system", content: `You are a translator. Translate into ${targetLang}.` },
        { role: "user", content: text },
      ],
    });

    const translated = completion.choices[0]?.message?.content || "";

    return NextResponse.json({ translated });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Translation failed" }, { status: 500 });
  }
}
