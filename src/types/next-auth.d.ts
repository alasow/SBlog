// src/types/next-auth.d.ts
import "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      email: string;
      role: "admin" | "teacher" | "student";
      permissions: string[];
      fullname?: string | null;
      mobile?: string | null;
      profileComplete?: boolean;
    };
  }

  interface User {
    id: string;
    role: "admin" | "teacher" | "student";
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    userId: string;
    role: "admin" | "teacher" | "student";
    expiresAt?: number;
    permissions: string[];
    fullname?: string | null;
    mobile?: string | null;
    profileComplete?: boolean;
  }
}
