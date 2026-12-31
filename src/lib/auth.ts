import { getCloudflareContext } from "@opennextjs/cloudflare";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { getDb } from "@/db";
import * as schema from "@/db/schema";

const isCloudflareWorker =
  typeof globalThis !== "undefined" && "Cloudflare" in globalThis;

function buildAuth(cfEnv?: Record<string, unknown>) {
  const envUrl =
    typeof cfEnv?.BETTER_AUTH_URL === "string"
      ? cfEnv.BETTER_AUTH_URL
      : process.env.BETTER_AUTH_URL;

  const rawBaseUrl = envUrl?.trim().replace(/^["']|["']$/g, "");
  const normalizedBaseUrl = rawBaseUrl
    ? rawBaseUrl.startsWith("http://") || rawBaseUrl.startsWith("https://")
      ? rawBaseUrl.replace(/\/+$/, "")
      : `https://${rawBaseUrl.replace(/\/+$/, "")}`
    : undefined;

  const envSecret =
    typeof cfEnv?.BETTER_AUTH_SECRET === "string"
      ? cfEnv.BETTER_AUTH_SECRET
      : process.env.BETTER_AUTH_SECRET;

  const authSecret =
    envSecret?.trim().replace(/^["']|["']$/g, "") ||
    (process.env.NEXT_PHASE === "phase-production-build"
      ? "build-time-placeholder-secret-not-for-runtime-use-32"
      : undefined);

  if (!authSecret && process.env.NEXT_PHASE !== "phase-production-build") {
    console.error("[auth] BETTER_AUTH_SECRET is missing in runtime environment.");
  }

  return betterAuth({
    database: drizzleAdapter(getDb(), {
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
        if (
          request &&
          "headers" in request &&
          request.headers instanceof Headers
        ) {
          origins.push(request.headers.get("origin"));
        }
      }
      return origins.filter((o): o is string => Boolean(o));
    },
    advanced: {
      ipAddress: {
        ipAddressHeaders: ["cf-connecting-ip", "x-forwarded-for"],
      },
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
}

export type AuthInstance = ReturnType<typeof buildAuth>;
export type AuthSession = AuthInstance["$Infer"]["Session"];
export type AuthUser = AuthSession["user"];

const requestAuthCache = new WeakMap<object, AuthInstance>();
let localAuthInstance: AuthInstance | undefined;

/**
 * Returns a request-scoped Better Auth instance inside Cloudflare Workers so
 * Drizzle + Hyperdrive bindings are never shared across requests.
 */
export function getAuth(): AuthInstance {
  if (isCloudflareWorker) {
    try {
      const cfContext = getCloudflareContext();
      if (cfContext && typeof cfContext === "object") {
        const cached = requestAuthCache.get(cfContext);
        if (cached) {
          return cached;
        }
        const instance = buildAuth(
          cfContext.env as Record<string, unknown> | undefined
        );
        requestAuthCache.set(cfContext, instance);
        return instance;
      }
    } catch {
      // Fallback if outside request context.
    }
  }

  if (!localAuthInstance || process.env.NODE_ENV !== "production") {
    localAuthInstance = buildAuth();
  }
  return localAuthInstance;
}
