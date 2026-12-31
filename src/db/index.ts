import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const connectionString =
  process.env.DATABASE_URL ??
  "postgresql://missing-database-url:invalid@localhost:5432/missing";

const isLocalDb =
  connectionString.includes("localhost") ||
  connectionString.includes("127.0.0.1");

const isCloudflareWorker =
  typeof globalThis !== "undefined" && "Cloudflare" in globalThis;

const globalForDb = globalThis as unknown as {
  postgresClient: ReturnType<typeof postgres> | undefined;
};

/**
 * `prepare: false` is strictly required for Supabase Session/Transaction Pooler
 * (PgBouncer) compatibility and serverless Worker environments.
 */
const client =
  globalForDb.postgresClient ??
  postgres(connectionString, {
    prepare: false,
    ssl: isLocalDb ? false : "require",
    max: isCloudflareWorker ? 3 : 5,
    idle_timeout: isCloudflareWorker ? 2 : 20,
    connect_timeout: 10,
  });

if (process.env.NODE_ENV !== "production") {
  globalForDb.postgresClient = client;
}

export const db = drizzle(client, { schema });
export { schema };
