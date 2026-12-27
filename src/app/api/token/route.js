import crypto from "crypto";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";

// Verifies the BetterAuth session on the server, then returns a short-lived
// HMAC-signed assertion. The browser presents it directly to the Express API,
// which verifies it and sets the JWT in an HTTPOnly cookie on the API domain.
export async function POST() {
  const auth = getAuth();
  if (!auth) {
    return NextResponse.json({ message: "Demo auth mode" }, { status: 400 });
  }
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    return NextResponse.json({ message: "Not signed in" }, { status: 401 });
  }
  const { email, name } = session.user;
  const exp = Date.now() + 5 * 60 * 1000;
  const secret = process.env.TOKEN_BRIDGE_SECRET || "";
  const signature = crypto
    .createHmac("sha256", secret)
    .update(`${email}|${name || ""}|${exp}`)
    .digest("hex");
  return NextResponse.json({ email, name: name || "", exp, signature });
}
