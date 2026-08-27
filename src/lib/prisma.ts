import { PrismaClient } from "@prisma/client";

// HMR-safe singleton: Next.js dev re-imports modules on every change, which would
// otherwise open a new connection pool each time until Postgres/Neon rejects them.
//
// Moving to Neon later: install `@prisma/adapter-neon` + `@neondatabase/serverless`
// and pass `{ adapter: new PrismaNeon({ connectionString: process.env.DATABASE_URL }) }`
// to `new PrismaClient(...)` here. Nothing else in the app needs to change.
const createPrismaClient = () =>
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

const globalForPrisma = globalThis as unknown as {
  prisma: ReturnType<typeof createPrismaClient> | undefined;
};

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
