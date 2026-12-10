import NextAuth, { type DefaultSession, type NextAuthConfig } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { DrizzleAdapter } from "@auth/drizzle-adapter";
import { db } from "@/lib/db";
import * as schema from "@/lib/db/schema";
import { DEMO_USERS, verifyPassword } from "@/lib/auth-users";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: "admin" | "customer";
    } & DefaultSession["user"];
  }
}

declare module "@auth/core/jwt" {
  interface JWT {
    id?: string;
    role?: "admin" | "customer";
  }
}

const providers: NonNullable<NextAuthConfig["providers"]> = [
  Credentials({
    name: "Email & password",
    credentials: {
      email: { label: "Email", type: "email" },
      password: { label: "Password", type: "password" },
    },
    async authorize(credentials) {
      const email = String(credentials?.email ?? "")
        .trim()
        .toLowerCase();
      const password = String(credentials?.password ?? "");
      if (!email || !password) return null;

      // live database path — authoritative when DATABASE_URL is set
      if (db) {
        try {
          const { users } = await import("@/lib/db/schema");
          const { eq } = await import("drizzle-orm");
          const user = await db.query.users.findFirst({
            where: eq(users.email, email),
          });
          if (user) {
            if (!user.passwordHash) return null;
            const ok = await verifyPassword(password, user.passwordHash);
            if (!ok) return null;
            return {
              id: user.id,
              email: user.email,
              name: user.name ?? undefined,
              role: user.role,
            };
          }
          // no such user in the db — fall through to the demo seed
        } catch (err) {
          console.error("[auth] database lookup failed, using demo fallback:", err);
        }
      }

      // demo fallback (no DATABASE_URL / user not seeded) — seeded admin
      const demo = DEMO_USERS.find((u) => u.email === email);
      if (demo) {
        const ok = await verifyPassword(password, demo.passwordHash);
        if (!ok) return null;
        return { id: demo.id, email: demo.email, name: demo.name, role: demo.role };
      }

      return null;
    },
  }),
];

// Google only activates when both env vars are present
if (process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET) {
  providers.push(
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
    })
  );
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  adapter: db
    ? DrizzleAdapter(db, {
        usersTable: schema.users,
        accountsTable: schema.accounts,
        sessionsTable: schema.sessions,
      })
    : undefined,
  session: { strategy: "jwt" },
  pages: { signIn: "/admin/login" },
  providers,
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as { role?: "admin" | "customer" }).role ?? "customer";
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id ?? token.sub ?? "";
        session.user.role = token.role ?? "customer";
      }
      return session;
    },
  },
});

/** Server-side guard for /admin pages, server actions and admin API routes. */
export async function requireAdmin(): Promise<{ ok: true } | { ok: false }> {
  const session = await safeAuth();
  if (session?.user?.role === "admin") return { ok: true };
  return { ok: false };
}

/**
 * Like auth(), but a stale/undecryptable session cookie (e.g. issued before
 * an AUTH_SECRET rotation) reads as signed-out instead of crashing the page.
 * The next sign-in overwrites the bad cookie.
 */
export async function safeAuth() {
  try {
    return await auth();
  } catch (err) {
    console.warn("[auth] invalid session cookie — treating as signed out:", err);
    return null;
  }
}
