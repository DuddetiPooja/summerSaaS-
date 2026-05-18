/**
 * Fix Auth.js URL env before NextAuth runs.
 * On Render, use RENDER_EXTERNAL_URL so redirects/logout stay on your real domain.
 */
export function getPublicAppUrl(): string | undefined {
  const renderUrl = process.env.RENDER_EXTERNAL_URL?.trim()?.replace(/\/$/, "");
  if (renderUrl) return renderUrl;

  const authUrl = process.env.AUTH_URL?.trim();
  const nextAuthUrl = process.env.NEXTAUTH_URL?.trim();

  const isBad = (url?: string) =>
    !url ||
    url.includes("your-service") ||
    url.includes("example.com");

  if (authUrl && !isBad(authUrl)) return authUrl.replace(/\/$/, "");
  if (nextAuthUrl && !isBad(nextAuthUrl)) return nextAuthUrl.replace(/\/$/, "");

  return undefined;
}

export function normalizeAuthEnv() {
  const publicUrl = getPublicAppUrl();

  if (publicUrl) {
    process.env.AUTH_URL = publicUrl;
    process.env.NEXTAUTH_URL = publicUrl;
    return;
  }

  const bad = (url?: string) =>
    url?.includes("your-service") || url?.includes("example.com");

  if (bad(process.env.AUTH_URL)) delete process.env.AUTH_URL;
  if (bad(process.env.NEXTAUTH_URL)) delete process.env.NEXTAUTH_URL;
}
