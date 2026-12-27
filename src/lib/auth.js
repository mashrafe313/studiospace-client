import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { MongoClient } from "mongodb";

// BetterAuth server instance (email/password + Google, MongoDB adapter).
// Created lazily so builds succeed before MONGODB_URI is configured.
let authInstance = null;

function mongoUri() {
  if (process.env.MONGODB_URI) return process.env.MONGODB_URI;
  // Some hosting dashboards mangle connection strings containing credentials;
  // allow the same URI to be supplied base64-encoded instead.
  if (process.env.MONGODB_URI_B64) {
    return Buffer.from(process.env.MONGODB_URI_B64, "base64").toString("utf8");
  }
  return null;
}

export function getAuth() {
  if (authInstance) return authInstance;
  const uri = mongoUri();
  if (!uri) return null;

  const client = new MongoClient(uri);
  const db = client.db(process.env.DB_NAME || "studiospace");

  authInstance = betterAuth({
    baseURL: process.env.BETTER_AUTH_URL,
    secret: process.env.BETTER_AUTH_SECRET,
    database: mongodbAdapter(db, { client }),
    emailAndPassword: {
      enabled: true,
      // Assignment flow: after registering, the user is sent to the Login page.
      autoSignIn: false,
      requireEmailVerification: false,
    },
    socialProviders:
      process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
        ? {
            google: {
              clientId: process.env.GOOGLE_CLIENT_ID,
              clientSecret: process.env.GOOGLE_CLIENT_SECRET,
            },
          }
        : {},
    trustedOrigins: process.env.BETTER_AUTH_URL ? [process.env.BETTER_AUTH_URL] : [],
  });
  return authInstance;
}
