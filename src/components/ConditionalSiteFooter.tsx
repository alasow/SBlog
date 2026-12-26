"use client";

import { usePathname } from "next/navigation";
import Footer from "@/components/Footer";

export default function ConditionalSiteFooter() {
  const pathname = usePathname();
  const isLessonReader = pathname.split("/").filter(Boolean).length >= 3 && pathname.startsWith("/lessons/");
  const isOpenReader = /^\/open-courses\/[^/]+\/[^/]+\/?$/.test(pathname);
  return isLessonReader || isOpenReader || pathname.startsWith("/blog-sites/") ? null : <Footer />;
}
