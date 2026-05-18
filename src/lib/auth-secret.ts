/**
 * JWT / session signing secret for Auth.js (NextAuth v5).
 *
 * Production (Render, Vercel, etc.): set **AUTH_SECRET** or **NEXTAUTH_SECRET**
 * in the host's Environment Variables (32+ random bytes, e.g. `openssl rand -base64 32`).
 *
 * Also set **AUTH_URL** to your public site URL (e.g. `https://your-app.onrender.com`)
 * so redirects and cookies work.
 *
 * @see https://errors.authjs.dev#missingsecret
 */
export function getAuthSecret(): string {
  const fromEnv =
    process.env.AUTH_SECRET?.trim() ||
    process.env.NEXTAUTH_SECRET?.trim() ||
    process.env.AUTHJS_SECRET?.trim();

  if (fromEnv) return fromEnv;

  if (process.env.NODE_ENV !== "production") {
    return (
      process.env.AUTH_DEV_FALLBACK_SECRET?.trim() ||
      "local-dev-only-bizpulse-auth-secret-min-32-chars-not-for-prod"
    );
  }

  throw new Error(
    "AUTH_SECRET (or NEXTAUTH_SECRET) is required in production. " +
      "In Render: Environment → add AUTH_SECRET, then redeploy. " +
      "Set AUTH_URL to your public URL (https://…onrender.com)."
  );
}
