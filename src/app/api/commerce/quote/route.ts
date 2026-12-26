import { NextResponse } from "next/server";
import { auth } from "@/lib/auth-helper";
import { pool } from "@/lib/db";
import { CommerceError } from "@/lib/server/commerce";
import { commerceError } from "@/lib/server/commerce-http";

export async function POST(request: Request) {
  if (!(await auth())?.user?.id) return NextResponse.json({ error: "Sign in to continue." }, { status: 401 });
  try {
    const { courseIds } = await request.json();
    if (!Array.isArray(courseIds) || !courseIds.length || courseIds.length > 50 || courseIds.some(id => !Number.isSafeInteger(id) || id < 1)) throw new CommerceError("Select valid courses.");
    const ids = [...new Set(courseIds)];
    const courses = (await pool.query<{ id: number; title: string; price: number; is_paid: boolean }>("SELECT id, title, price, is_paid FROM courses WHERE id = ANY($1::int[])", [ids])).rows;
    if (courses.length !== ids.length || courses.some(c => !c.is_paid || c.price < 1)) throw new CommerceError("A course is no longer available for purchase.");
    return NextResponse.json({ courses, totalCents: courses.reduce((sum, c) => sum + c.price, 0) });
  } catch (error) { return commerceError(error); }
}
