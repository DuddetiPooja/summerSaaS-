import { signOut } from "next-auth/react";

/**
 * Sign out and land on the current site's home page.
 * Avoids NextAuth resolving "/" against a stale AUTH_URL / callback-url cookie
 * (e.g. https://your-service.onrender.com).
 */
export async function clientSignOut() {
  await signOut({ redirect: false });
  if (typeof window !== "undefined") {
    window.location.assign(`${window.location.origin}/`);
  }
}
