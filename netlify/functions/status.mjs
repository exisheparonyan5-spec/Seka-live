import { RoomServiceClient } from "@livekit/server-sdk";

export default async () => {
  const { LIVEKIT_URL, LIVEKIT_API_KEY, LIVEKIT_API_SECRET } = process.env;
  if (!LIVEKIT_URL || !LIVEKIT_API_KEY || !LIVEKIT_API_SECRET) {
    return { statusCode: 200, headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ live: false, configured: false }) };
  }
  try {
    const service = new RoomServiceClient(LIVEKIT_URL, LIVEKIT_API_KEY, LIVEKIT_API_SECRET);
    const participants = await service.listParticipants("seka-main");
    const live = participants.some(p => p.identity === "seka-admin" && (p.tracks || []).some(t => t.type === 1));
    return { statusCode: 200, headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ live, configured: true }) };
  } catch {
    return { statusCode: 200, headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ live: false, configured: true }) };
  }
};