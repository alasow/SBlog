import { auth } from "@/lib/auth-helper";
import { getEnrolledCourses } from "@/lib/course-access";

export async function GET() {
  const session = await auth();
  if (!session) return Response.json([]);

  const courses = await getEnrolledCourses(session);
  return Response.json(courses);
}
