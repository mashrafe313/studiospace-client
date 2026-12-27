import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({});
export const { signIn, signUp, signOut, useSession } = authClient;

export const betterAuthEnabled =
  process.env.NEXT_PUBLIC_BETTER_AUTH_ENABLED === "true";
