import type { Role } from "@/generated/prisma";
import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      email: string;
      name: string;
      role: Role;
      organizationId: string;
      businessName: string;
    } & DefaultSession["user"];
  }

  interface User {
    role: Role;
    organizationId: string;
    businessName: string;
  }
}

declare module "@auth/core/jwt" {
  interface JWT {
    id: string;
    role: Role;
    organizationId: string;
    businessName: string;
  }
}
