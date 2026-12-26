import { existsSync } from "node:fs";
import { defineConfig } from "drizzle-kit";

// Load Next.js env files if present (.env.local takes precedence over .env)
if (typeof process.loadEnvFile === "function") {
  if (existsSync(".env.local")) process.loadEnvFile(".env.local");
  if (existsSync(".env")) process.loadEnvFile(".env");
}

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error(
    "DATABASE_URL is not set. Create a .env (or .env.local) file from .env.example with your Supabase Session Pooler URI."
  );
}

export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: databaseUrl,
  },
  verbose: true,
  strict: true,
});
