import { signOut } from "next-auth/react";

export const BROWSER_LOGOUT_EVENT = "sarmad:browser-logout";

export function logoutBrowserSession(callbackUrl = "/login") {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(BROWSER_LOGOUT_EVENT, String(Date.now()));
  }

  return signOut({ callbackUrl });
}
