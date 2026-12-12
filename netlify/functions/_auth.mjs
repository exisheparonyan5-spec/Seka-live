import crypto from "node:crypto";

const COOKIE = "seka_admin";

function sign(value, secret) {
  return crypto.createHmac("sha256", secret).update(value).digest("base64url");
}

export function makeSession(secret) {
  const payload = Buffer.from(JSON.stringify({
    role: "admin",
    exp: Date.now() + 1000 * 60 * 60 * 12
  })).toString("base64url");
  return `${payload}.${sign(payload, secret)}`;
}

export function isAdmin(event) {
  const secret = process.env.SESSION_SECRET;
  if (!secret) return false;
  const cookieHeader = event.headers.cookie || event.headers.Cookie || "";
  const token = cookieHeader.split(";").map(x => x.trim())
    .find(x => x.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1);
  if (!token) return false;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return false;
  const expected = sign(payload, secret);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString());
    return data.role === "admin" && data.exp > Date.now();
  } catch {
    return false;
  }
}

export const cookieName = COOKIE;
