import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { db } from "@/db";
import * as schema from "@/db/schema";

const rawBaseUrl = process.env.BETTER_AUTH_URL?.trim();
const normalizedBaseUrl = rawBaseUrl
  ? rawBaseUrl.startsWith("http://") || rawBaseUrl.startsWith("https://")
    ? rawBaseUrl.replace(/\/+$/, "")
    : `https://${rawBaseUrl.replace(/\/+$/, "")}`
  : undefined;

const authSecret =
  process.env.BETTER_AUTH_SECRET?.trim() ||
  (process.env.NEXT_PHASE === "phase-production-build"
    ? "build-time-placeholder-secret-not-for-runtime-use-32"
    : undefined);

if (!authSecret && process.env.NEXT_PHASE !== "phase-production-build") {
  console.error("[auth] BETTER_AUTH_SECRET is missing in runtime environment.");
}

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
    schema,
  }),
  secret: authSecret,
  baseURL: normalizedBaseUrl,
  trustedOrigins: (request) => {
    const origins: Array<string | null | undefined> = [
      normalizedBaseUrl,
      "http://localhost:3000",
      "http://127.0.0.1:3000",
    ];
    if (process.env.NODE_ENV !== "production") {
      origins.push(
        "http://localhost:*",
        "http://127.0.0.1:*",
        "http://192.168.*.*:*",
        "http://10.*.*.*:*"
      );
      if (request && "headers" in request && request.headers instanceof Headers) {
        origins.push(request.headers.get("origin"));
      }
    }
    return origins.filter((o): o is string => Boolean(o));
  },
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
  },
  user: {
    additionalFields: {
      businessName: {
        type: "string",
        required: false,
        input: true,
      },
      phone: {
        type: "string",
        required: false,
        input: true,
      },
      upiId: {
        type: "string",
        required: false,
        input: true,
      },
      defaultCowRate: {
        type: "string",
        required: false,
        defaultValue: "60.00",
        input: true,
      },
      defaultBuffaloRate: {
        type: "string",
        required: false,
        defaultValue: "75.00",
        input: true,
      },
    },
  },
  plugins: [nextCookies()],
});

export type AuthSession = typeof auth.$Infer.Session;
export type AuthUser = AuthSession["user"];
