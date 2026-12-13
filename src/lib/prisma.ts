import { PrismaClient } from "@prisma/client";
import fs from "node:fs";
import path from "node:path";

function resolveDatabaseUrl(): string | undefined {
  const envUrl = process.env.DATABASE_URL;

  // On serverless hosts (e.g. Vercel) where local filesystem is read-only or DATABASE_URL is unset,
  // copy the bundled pre-seeded SQLite snapshot to /tmp so reads & writes work out of the box.
  if (process.env.VERCEL || !envUrl) {
    const tmpDbPath = "/tmp/nyayasetu.db";
    if (!fs.existsSync(tmpDbPath)) {
      const seedDbPath = path.join(process.cwd(), "prisma", "seed.db");
      if (fs.existsSync(seedDbPath)) {
        fs.copyFileSync(seedDbPath, tmpDbPath);
      }
    }
    return `file:${tmpDbPath}`;
  }

  return envUrl;
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

const resolvedUrl = resolveDatabaseUrl();

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    ...(resolvedUrl ? { datasourceUrl: resolvedUrl } : {}),
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
