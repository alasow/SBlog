import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";
import { blogSiteFromHost } from "@/lib/blog-site-policy";

export async function middleware(req: NextRequest) {
  const site = blogSiteFromHost(req.headers.get("host"));
  if (site) {
    const path = req.nextUrl.pathname;
    if (path === "/api/blog-feedback" && req.method === "GET") return NextResponse.next();
    if (path === "/" || /^\/posts\/[a-z0-9-]+\/?$/.test(path)) {
      const url = req.nextUrl.clone();
      url.pathname = `/blog-sites/${site}${path === "/" ? "" : path}`;
      return NextResponse.rewrite(url);
    }
    if (!path.startsWith("/blog-sites/")) return new NextResponse("Not found", { status: 404 });
  }
  const token = await getToken({
    req,
    secret: process.env.NEXTAUTH_SECRET,
  });

  const isProtected =
    req.nextUrl.pathname.startsWith("/lessons") ||
    req.nextUrl.pathname.startsWith("/dashboard");

  if (isProtected && !token) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("callbackUrl", req.nextUrl.pathname + req.nextUrl.search);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.[a-zA-Z0-9]+$).*)"],
};
