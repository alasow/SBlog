import LayoutClientWrapper from "@/components/LayoutClientWrapper";
import { auth } from "@/lib/auth-helper";

export default async function LearningLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  return <LayoutClientWrapper initialRole={session?.user.role}>{children}</LayoutClientWrapper>;
}
