"use client";

import { getSession, signOut, useSession } from "next-auth/react";
import { useEffect, useRef, useState } from "react";
import { BROWSER_LOGOUT_EVENT } from "@/lib/browser-logout";

function expiredLoginUrl() {
  const returnTo = window.location.pathname + window.location.search;
  return `/login?reason=session-expired&callbackUrl=${encodeURIComponent(returnTo)}`;
}

export default function SessionWatcher() {
  const { data: session, status } = useSession();
  const wasAuthenticated = useRef(false);
  const redirecting = useRef(false);
  const [verifiedExpiry, setVerifiedExpiry] = useState(0);

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === BROWSER_LOGOUT_EVENT) {
        redirecting.current = true;
        void signOut({ callbackUrl: "/login" });
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  useEffect(() => {
    if (status === "authenticated") wasAuthenticated.current = true;
    if (status === "unauthenticated" && wasAuthenticated.current && !redirecting.current &&
      (window.location.pathname.startsWith("/dashboard") || window.location.pathname.startsWith("/lessons"))) {
      redirecting.current = true;
      window.location.replace(expiredLoginUrl());
    }
  }, [status]);

  useEffect(() => {
    if (status !== "authenticated" || !session?.expires) return;
    const expiry = Math.max(new Date(session.expires).getTime(), verifiedExpiry);
    if (!Number.isFinite(expiry)) return;
    let active = true;
    const timer = window.setTimeout(async () => {
      // Another tab or the session refresh may have extended the JWT.
      const fresh = await getSession({ broadcast: false }).catch(() => null);
      if (!active || redirecting.current) return;
      const nextExpiry = fresh ? new Date(fresh.expires).getTime() : 0;
      if (nextExpiry > Date.now()) {
        setVerifiedExpiry(nextExpiry);
      } else {
        redirecting.current = true;
        void signOut({ callbackUrl: expiredLoginUrl() }).catch(() => window.location.replace(expiredLoginUrl()));
      }
    }, Math.max(0, Math.min(expiry - Date.now() + 1000, 2147483647)));
    return () => { active = false; window.clearTimeout(timer); };
  }, [session?.expires, status, verifiedExpiry]);

  return null;
}
