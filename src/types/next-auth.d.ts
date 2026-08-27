import type { Role } from "@prisma/client";
import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface User {
    role: Role;
  }

  interface Session {
    user: {
      id: string;
      role: Role;
    } & DefaultSession["user"];
  }
}

// `next-auth/jwt` only re-exports `@auth/core/jwt` (`export *`), so augment the
// source module for the interface merge to actually take effect.
declare module "@auth/core/jwt" {
  interface JWT {
    id: string;
    role: Role;
  }
}
