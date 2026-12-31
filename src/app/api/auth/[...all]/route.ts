import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/lib/auth";

const handlers = toNextJsHandler(auth);

export async function GET(request: Request) {
  try {
    return await handlers.GET(request);
  } catch (error) {
    console.error("[api/auth GET] Failed:", error);
    throw error;
  }
}

export async function POST(request: Request) {
  try {
    return await handlers.POST(request);
  } catch (error) {
    console.error("[api/auth POST] Failed:", error);
    throw error;
  }
}
