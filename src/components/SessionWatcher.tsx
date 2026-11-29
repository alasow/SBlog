"use client";

import { signOut, useSession } from "next-auth/react";
import { useEffect } from "react";
import toast from "react-hot-toast";
import { BROWSER_LOGOUT_EVENT } from "@/lib/browser-logout";

export default function SessionWatcher() {
  const { data: session, status } = useSession();

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === BROWSER_LOGOUT_EVENT) {
        signOut({ callbackUrl: "/login" });
      }
    };

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  useEffect(() => {
    if (status === "authenticated") {
      const expires = new Date(session.expires).getTime();
      const now = Date.now();

      const timeout = expires - now;

      if (timeout <= 0) {
        signOut({ callbackUrl: "/login?reason=session-expired" });
        return;
      }

      const timer = setTimeout(() => {
        toast.error("Session expired. Please login again.");
        signOut({ callbackUrl: "/login?reason=session-expired" });
      }, timeout);

      return () => clearTimeout(timer);
    }
  }, [session, status]);

  return null;
}
