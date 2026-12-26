"use client";

import { SessionProvider } from "next-auth/react";
import SessionWatcher from "./SessionWatcher";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider refetchInterval={300}>
      <SessionWatcher />
      {children}
    </SessionProvider>
  );
}
