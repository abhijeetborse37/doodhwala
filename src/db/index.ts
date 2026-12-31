import { getCloudflareContext } from "@opennextjs/cloudflare";
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

type DatabaseInstance = NodePgDatabase<typeof schema>;

const isCloudflareWorker =
  typeof globalThis !== "undefined" && "Cloudflare" in globalThis;

const globalForDb = globalThis as unknown as {
  pgPool: Pool | undefined;
  pgDb: DatabaseInstance | undefined;
};

const requestDbCache = new WeakMap<object, DatabaseInstance>();

function sanitizeDatabaseUrl(raw: string | undefined): string {
  const cleaned = raw?.trim().replace(/^["']|["']$/g, "");
  return (
    cleaned ||
    "postgresql://missing-database-url:invalid@localhost:5432/missing"
  );
}

function getRequestHyperdrive(): {
  context: object;
  connectionString: string;
} | null {
  if (!isCloudflareWorker) {
    return null;
  }

  try {
    const cfContext = getCloudflareContext();
    if (!cfContext || typeof cfContext !== "object") {
      return null;
    }

    const envRecord = cfContext.env as Record<string, unknown> | undefined;
    const hyperdrive = envRecord?.HYPERDRIVE as
      | { connectionString?: string }
      | undefined;

    if (
      typeof hyperdrive?.connectionString === "string" &&
      hyperdrive.connectionString.length > 0
    ) {
      return {
        context: cfContext,
        connectionString: hyperdrive.connectionString,
      };
    }
  } catch {
    // Outside Cloudflare request context (build time or local Node scripts).
  }

  return null;
}

function getLocalDb(): DatabaseInstance {
  if (globalForDb.pgDb && process.env.NODE_ENV !== "production") {
    return globalForDb.pgDb;
  }

  const connectionString = sanitizeDatabaseUrl(process.env.DATABASE_URL);
  const isLocalDb =
    connectionString.includes("localhost") ||
    connectionString.includes("127.0.0.1");

  const pool =
    globalForDb.pgPool ??
    new Pool({
      connectionString,
      max: 5,
      idleTimeoutMillis: 20_000,
      connectionTimeoutMillis: 10_000,
      ssl: isLocalDb ? false : { rejectUnauthorized: false },
    });

  const instance = drizzle(pool, { schema });

  if (process.env.NODE_ENV !== "production") {
    globalForDb.pgPool = pool;
    globalForDb.pgDb = instance;
  }

  return instance;
}

/**
 * Returns a request-scoped Drizzle + node-postgres instance backed by Cloudflare
 * Hyperdrive inside Workers, or a pooled DATABASE_URL connection locally.
 */
export function getDb(): DatabaseInstance {
  const hyperdrive = getRequestHyperdrive();
  if (hyperdrive) {
    const cached = requestDbCache.get(hyperdrive.context);
    if (cached) {
      return cached;
    }

    const pool = new Pool({
      connectionString: hyperdrive.connectionString,
      max: 5,
      idleTimeoutMillis: 1_000,
    });
    const instance = drizzle(pool, { schema });
    requestDbCache.set(hyperdrive.context, instance);
    return instance;
  }

  return getLocalDb();
}

export const db: DatabaseInstance = new Proxy({} as DatabaseInstance, {
  get(_target, prop) {
    const activeDb = getDb();
    const value = Reflect.get(activeDb, prop, activeDb);
    return typeof value === "function" ? value.bind(activeDb) : value;
  },
});

export { schema };
