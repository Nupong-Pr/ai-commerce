import type { NextAuthConfig } from "next-auth";

/**
 * Edge/proxy-safe slice of the auth config: no database, no bcrypt.
 * The Credentials provider itself is added in `auth.ts` (Node runtime).
 */
export default {
  pages: {
    signIn: "/login",
  },
  session: {
    // Required for the Credentials provider (no DB session rows).
    strategy: "jwt",
  },
  callbacks: {
    // Runs in `proxy.ts` for every matched request. Return false -> redirect to signIn.
    authorized({ auth, request: { nextUrl } }) {
      const user = auth?.user;
      const { pathname } = nextUrl;

      if (pathname.startsWith("/admin")) {
        return user?.role === "ADMIN";
      }
      if (pathname.startsWith("/checkout") || pathname.startsWith("/orders")) {
        return !!user;
      }
      return true;
    },
    jwt({ token, user }) {
      if (user) {
        token.id = user.id as string;
        token.role = user.role;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = token.id;
        session.user.role = token.role;
      }
      return session;
    },
  },
  providers: [],
} satisfies NextAuthConfig;
