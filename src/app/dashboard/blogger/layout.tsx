import { redirect } from "next/navigation";
import Link from "next/link";
import { Globe, Newspaper, MessageCircle } from "lucide-react";
import { auth } from "@/lib/auth-helper";
import SarmadLogo from "@/components/SarmadLogo";
import WorkspaceAccountMenu from "@/components/WorkspaceAccountMenu";

export default async function BloggerLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session) redirect("/login");
  if (session.user.role !== "blogger") redirect("/403");
  return <main className="min-h-screen bg-[#f5f7fc] text-[#142039]"><header className="sticky top-0 z-40 flex min-h-14 items-center justify-between border-b border-[#dbe4ef] bg-white px-5 sm:px-7"><SarmadLogo variant="light" /><div className="flex items-center gap-3"><span className="text-sm text-[#53627a]">Blogger workspace</span><WorkspaceAccountMenu displayName={session.user.fullname || session.user.email} role="Blogger" /></div></header>
    <nav className="flex flex-wrap gap-4 border-b border-[#dbe4ef] bg-white px-5 py-3 text-sm font-medium text-[#435887]"><Link href="/dashboard/blogger" className="inline-flex items-center gap-2"><Globe className="h-4 w-4" />My blog site</Link><Link href="/dashboard/blogger/studio" className="inline-flex items-center gap-2"><Newspaper className="h-4 w-4" />Blog Studio</Link><Link href="/dashboard/blogger/feedback" className="inline-flex items-center gap-2"><MessageCircle className="h-4 w-4" />Comments &amp; Feedback</Link></nav>{children}</main>;
}
