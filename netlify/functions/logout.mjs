import { cookieName } from "./_auth.mjs";
export default async () => ({
  statusCode: 200,
  headers: {
    "Content-Type": "application/json",
    "Set-Cookie": `${cookieName}=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0`
  },
  body: JSON.stringify({ ok: true })
});