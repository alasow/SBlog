import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";

/**
 * Server-side session helper
 * Safe for route handlers & server components
 */
export async function auth() {
  return await getServerSession(authOptions);
}
