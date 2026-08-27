import NextAuth from "next-auth";
import authConfig from "./src/auth.config";

// Next.js 16 renamed Middleware -> Proxy. This runs the edge-safe auth config's
// `authorized` callback for every matched route; unauthorized requests are
// redirected to the sign-in page. Page/route/action handlers re-check via the
// DAL (src/lib/dal.ts) — the proxy is a first gate, not the only one.
const { auth } = NextAuth(authConfig);

export default auth;

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|gif|svg|webp|ico)$).*)"],
};
