// src/types/next-auth.d.ts
import "next-auth";
import type { Role } from "@/types/roles";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      email: string;
      role: Role;
      permissions: string[];
      fullname?: string | null;
      mobile?: string | null;
      profileComplete?: boolean;
    };
  }

  interface User {
    id: string;
    role: Role;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    userId: string;
    role: Role;
    expiresAt?: number;
    permissions: string[];
    fullname?: string | null;
    mobile?: string | null;
    profileComplete?: boolean;
  }
}
