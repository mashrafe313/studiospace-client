import { NextResponse } from "next/server";
import { toNextJsHandler } from "better-auth/next-js";
import { getAuth } from "@/lib/auth";

async function handler(request) {
  const auth = getAuth();
  if (!auth) {
    return NextResponse.json(
      { message: "BetterAuth is not configured yet (set MONGODB_URI and BETTER_AUTH_SECRET)." },
      { status: 503 }
    );
  }
  const { GET, POST } = toNextJsHandler(auth);
  return request.method === "POST" ? POST(request) : GET(request);
}

export { handler as GET, handler as POST };
