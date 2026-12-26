// src/auth.ts
import type { NextAuthOptions } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import GitHubProvider from "next-auth/providers/github";
import FacebookProvider from "next-auth/providers/facebook";
import { getPermissionsByUserId } from "@/lib/permissions";

import { pool } from "@/lib/db";
import { verifyPassword } from "@/lib/password";
import { Role } from "@/types/roles";
import { getOrCreateOAuthUser } from "@/lib/user-service";

type AuthUserWithRole = {
  id?: string;
  role?: Role;
  fullname?: string | null;
  mobile?: string | null;
};

const SESSION_MAX_AGE_SECONDS = 8 * 60 * 60;

export const authOptions: NextAuthOptions = {
  session: {
    strategy: "jwt",
    maxAge: SESSION_MAX_AGE_SECONDS,
  },

  jwt: {
    maxAge: SESSION_MAX_AGE_SECONDS,
  },

  providers: [
    // 🔐 Credentials
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },

      async authorize(credentials) {
        if (!credentials?.email || !credentials.password) return null;

        const res = await pool.query<{
          id: string;
          email: string;
          password_hash: string;
          role: Role;
          email_verified: boolean;
        }>(
          `
          SELECT
            u.id,
            u.email,
            u.password_hash,
            u.email_verified,
            r.name AS role
          FROM users u
          JOIN roles r ON r.id = u.role_id
          WHERE u.email = $1
          `,
          [credentials.email]
        );

        const user = res.rows[0];
        if (!user) return null;
        if (!user.email_verified) {
          throw new Error("EMAIL_NOT_VERIFIED");
        }

        const valid = await verifyPassword(
          credentials.password,
          user.password_hash
        );

        if (!valid) return null;

        return {
          id: user.id,
          email: user.email,
          role: user.role,
        };
      },
    }),

    // 🌐 OAuth Providers
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),

    GitHubProvider({
      clientId: process.env.GITHUB_CLIENT_ID!,
      clientSecret: process.env.GITHUB_CLIENT_SECRET!,
    }),

    FacebookProvider({
      clientId: process.env.FACEBOOK_CLIENT_ID!,
      clientSecret: process.env.FACEBOOK_CLIENT_SECRET!,
    }),

  ],

  callbacks: {
    // ✅ Ensure OAuth users exist in DB
    async signIn({ user, account }) {
      if (account?.provider !== "credentials") {
        if (!user.email) return false;

        const dbUser = await getOrCreateOAuthUser({
          email: user.email,
          name: user.name,
        });

        const authUser = user as AuthUserWithRole;
        authUser.id = dbUser.id;
        authUser.role = dbUser.role;
        authUser.fullname = dbUser.fullname;
        authUser.mobile = dbUser.mobile;
      }
      return true;
    },

    // ✅ Attach data to JWT
    async jwt({ token, user }) {
      if (user) {
    const authUser = user as AuthUserWithRole;
    if (authUser.id) token.userId = authUser.id;
    token.role = authUser.role ?? "student";
    token.fullname = authUser.fullname ?? null;
    token.mobile = authUser.mobile ?? null;
  }

  // ALWAYS load permissions if userId exists
  if (token.userId) {
    const permissions = await getPermissionsByUserId(token.userId as string);
    token.permissions = permissions.map(p => p.code);
    const profile = await pool.query<{ fullname: string | null; mobile: string | null; role: Role }>(
      "SELECT u.fullname, u.mobile, r.name AS role FROM users u JOIN roles r ON r.id = u.role_id WHERE u.id = $1",
      [token.userId],
    );
    if (profile.rows[0]) token.role = profile.rows[0].role;
    token.fullname = profile.rows[0]?.fullname ?? null;
    token.mobile = profile.rows[0]?.mobile ?? null;
    token.profileComplete = Boolean(token.fullname && token.mobile);
  }
      // if (user) {
      //   token.userId = (user as any).id;
      //   token.role = (user as any).role ?? "student";
      //    // 🔐 LOAD PERMISSIONS
      //    const permissions = await getPermissionsByUserId(token.userId);
      //    token.permissions = permissions.map(p => p.code);

      // }
      return token;
    },

    // ✅ Expose data to client session
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.userId as string;
        session.user.role = token.role as Role;
        session.user.permissions = token.permissions as string[];
        session.user.fullname = token.fullname;
        session.user.mobile = token.mobile;
        session.user.profileComplete = token.profileComplete;
      }
      return session;
    },
  },

  pages: {
    signIn: "/login",
  },
};
