import { NextResponse } from "next/server";
import { auth } from "@/lib/auth-helper";
import { enrollCourse } from "@/lib/course-access";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { courseId } = await req.json();
  const parsedCourseId = Number(courseId);
  if (!Number.isInteger(parsedCourseId)) {
    return NextResponse.json({ error: "Invalid course" }, { status: 400 });
  }

  const result = await enrollCourse(session.user.id, parsedCourseId);
  if (!result.ok) {
    return NextResponse.json({ error: result.message }, { status: result.status });
  }

  return NextResponse.json({ success: true, message: result.message });
}
