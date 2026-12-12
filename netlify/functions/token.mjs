import { AccessToken } from "@livekit/server-sdk";
import { isAdmin } from "./_auth.mjs";

export default async (request) => {
  if (request.httpMethod !== "POST") return { statusCode: 405, body: "Method not allowed" };
  const { LIVEKIT_URL, LIVEKIT_API_KEY, LIVEKIT_API_SECRET } = process.env;
  if (!LIVEKIT_URL || !LIVEKIT_API_KEY || !LIVEKIT_API_SECRET) {
    return { statusCode: 500, body: JSON.stringify({ error: "LiveKit settings are not configured." }) };
  }
  let body;
  try { body = JSON.parse(request.body || "{}"); } catch {
    return { statusCode: 400, body: JSON.stringify({ error: "Invalid request." }) };
  }
  const admin = isAdmin(request);
  if (body.role === "admin" && !admin) {
    return { statusCode: 401, body: JSON.stringify({ error: "Admin login required." }) };
  }
  const role = admin && body.role === "admin" ? "admin" : "viewer";
  const identity = role === "admin" ? "seka-admin" : `viewer-${crypto.randomUUID()}`;
  const token = new AccessToken(LIVEKIT_API_KEY, LIVEKIT_API_SECRET, {
    identity,
    name: role === "admin" ? "SEKA Admin" : String(body.name || "Հյուր").slice(0, 24),
    ttl: "2h"
  });
  token.addGrant({
    room: "seka-main",
    roomJoin: true,
    canPublish: role === "admin",
    canSubscribe: true,
    canPublishData: true
  });
  return {
    statusCode: 200,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token: await token.toJwt(), url: LIVEKIT_URL, role })
  };
};