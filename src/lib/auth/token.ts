/** Session token helpers. Edge/Node compatible (used by proxy.ts and server code). */
import { jwtVerify, SignJWT } from "jose";

export const SESSION_COOKIE = "admin_session";
export const SESSION_TTL_SECONDS = 60 * 60 * 8; // 8 hours

let warned = false;
function secretKey(): Uint8Array {
  let secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    if (process.env.NODE_ENV === "production" && process.env.ALLOW_INSECURE_AUTH_SECRET !== "1") {
      throw new Error("AUTH_SECRET must be set to a random string of at least 32 characters in production.");
    }
    if (!warned) {
      console.warn("[auth] AUTH_SECRET is not set; using an insecure development secret.");
      warned = true;
    }
    secret = "insecure-development-secret-change-me-0000000000";
  }
  return new TextEncoder().encode(secret);
}

export type SessionPayload = { sub: string; v: number };

export async function signSession(payload: SessionPayload): Promise<string> {
  return new SignJWT({ v: payload.v })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
    .sign(secretKey());
}

export async function verifySessionToken(token: string | undefined): Promise<SessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey(), { algorithms: ["HS256"] });
    if (typeof payload.sub !== "string" || typeof payload.v !== "number") return null;
    return { sub: payload.sub, v: payload.v };
  } catch {
    return null;
  }
}
