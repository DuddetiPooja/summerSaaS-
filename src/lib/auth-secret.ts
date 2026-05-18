import { createHash } from "crypto";
import { normalizeAuthEnv } from "@/lib/normalize-auth-env";

/**
 * JWT signing secret for Auth.js.
 * Production: set AUTH_SECRET or NEXTAUTH_SECRET, or we derive a stable secret from DATABASE_URL
 * (hackathon convenience — prefer explicit AUTH_SECRET for real production).
 */
export function getAuthSecret(): string {
  normalizeAuthEnv();

  const fromEnv =
    process.env.AUTH_SECRET?.trim() ||
    process.env.NEXTAUTH_SECRET?.trim() ||
    process.env.AUTHJS_SECRET?.trim();

  if (fromEnv) return fromEnv;

  const dbUrl = process.env.DATABASE_URL?.trim();
  if (dbUrl) {
    return createHash("sha256")
      .update(`bizpulse-auth:${dbUrl}`)
      .digest("base64");
  }

  if (process.env.NODE_ENV !== "production") {
    return "local-dev-only-bizpulse-auth-secret-min-32-chars-not-for-prod";
  }

  throw new Error(
    "Set DATABASE_URL on Render (required). Optionally set AUTH_SECRET for a custom session key."
  );
}
