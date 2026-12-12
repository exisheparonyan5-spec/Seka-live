import { makeSession, cookieName } from "./_auth.mjs";

export default async (request) => {
  if (request.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method not allowed" };
  }
  const { ADMIN_USERNAME, ADMIN_PASSWORD, SESSION_SECRET } = process.env;
  if (!ADMIN_USERNAME || !ADMIN_PASSWORD || !SESSION_SECRET) {
    return { statusCode: 500, body: JSON.stringify({ error: "Admin settings are not configured." }) };
  }
  let body;
  try { body = JSON.parse(request.body || "{}"); }
  catch { return { statusCode: 400, body: JSON.stringify({ error: "Invalid request." }) }; }

  const username = String(body.username || "");
  const password = String(body.password || "");
  const userOk = username === ADMIN_USERNAME;
  const passOk = password.length === ADMIN_PASSWORD.length &&
    Buffer.from(password).equals(Buffer.from(ADMIN_PASSWORD));
  if (!userOk || !passOk) {
    return { statusCode: 401, body: JSON.stringify({ error: "Սխալ մուտքանուն կամ գաղտնաբառ։" }) };
  }

  const session = makeSession(SESSION_SECRET);
  return {
    statusCode: 200,
    headers: {
      "Content-Type": "application/json",
      "Set-Cookie": `${cookieName}=${session}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=43200`
    },
    body: JSON.stringify({ ok: true })
  };
};