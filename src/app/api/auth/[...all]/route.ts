import { toNextJsHandler } from "better-auth/next-js";
import { getAuth } from "@/lib/auth";

export async function GET(request: Request) {
  try {
    return await toNextJsHandler(getAuth()).GET(request);
  } catch (error) {
    console.error("[api/auth GET] Failed:", error);
    throw error;
  }
}

export async function POST(request: Request) {
  try {
    return await toNextJsHandler(getAuth()).POST(request);
  } catch (error) {
    console.error("[api/auth POST] Failed:", error);
    throw error;
  }
}
