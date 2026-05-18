import type { NextAuthConfig } from "next-auth";
import type { Role } from "@/generated/prisma";
import { getAuthSecret } from "@/lib/auth-secret";
import { normalizeAuthEnv } from "@/lib/normalize-auth-env";

normalizeAuthEnv();

/**
 * Edge-safe auth config — no Prisma, bcrypt, or Node crypto.
 * Used by middleware. Full providers live in lib/auth.ts.
 */
export const authConfig = {
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
  providers: [],
  trustHost: true,
  secret: getAuthSecret(),
  callbacks: {
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as Role;
        session.user.organizationId = token.organizationId as string;
        session.user.businessName = token.businessName as string;
      }
      return session;
    },
  },
} satisfies NextAuthConfig;
