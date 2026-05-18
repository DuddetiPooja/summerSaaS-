/**
 * Fix Auth.js URL env before NextAuth runs.
 * On Render, `RENDER_EXTERNAL_URL` is set automatically — use it so redirects stay on your real domain.
 */
export function normalizeAuthEnv() {
  const renderUrl = process.env.RENDER_EXTERNAL_URL?.trim()?.replace(/\/$/, "");
  if (renderUrl) {
    process.env.AUTH_URL = renderUrl;
    process.env.NEXTAUTH_URL = renderUrl;
    return;
  }

  const bad = (url?: string) =>
    url?.includes("your-service") || url?.includes("example.com");

  if (bad(process.env.AUTH_URL)) delete process.env.AUTH_URL;
  if (bad(process.env.NEXTAUTH_URL)) delete process.env.NEXTAUTH_URL;
}
