import { Room, RoomEvent, Track, createLocalTracks } from "https://cdn.jsdelivr.net/npm/livekit-client@2.13.3/dist/livekit-client.esm.mjs";

const $ = id => document.getElementById(id);
let room = null, role = "viewer", viewerName = "Հյուր", liveConnected = false;
const setStatus = (live, configured=true) => {
  $("statusDot").classList.toggle("on", live);
  $("statusText").textContent = !configured ? "ԿԱՐԳԱՎՈՐՈՒՄ Է ՊԵՏՔ" : live ? "ԵԹԵՐԸ ՄԻԱՑՎԱԾ Է" : "ԵԹԵՐԸ ԱՆՋԱՏՎԱԾ Է";
  $("livePulse").classList.toggle("active", live);
  $("videoPlaceholder").classList.toggle("hidden", liveConnected);
  $("connectionLabel").textContent = live ? "LIVE" : "ՍՊԱՍՈՒՄ Է";
  $("adminStatusDot").classList.toggle("on", live);
  $("adminStatusText").textContent = live ? "ԵԹԵՐԸ ՄԻԱՑՎԱԾ Է" : "ԵԹԵՐԸ ԱՆՋԱՏՎԱԾ Է";
};

async function refreshStatus() {
  try {
    const r = await fetch("/.netlify/functions/status");
    const data = await r.json();
    setStatus(data.live, data.configured);
  } catch { setStatus(false, false); }
}
refreshStatus();
setInterval(refreshStatus, 7000);

$("adminOpen").onclick = () => $("adminModal").classList.remove("hidden");
$("modalClose").onclick = () => $("adminModal").classList.add("hidden");
$("adminModal").addEventListener("click", e => { if (e.target === $("adminModal")) $("adminModal").classList.add("hidden"); });

$("loginForm").addEventListener("submit", async e => {
  e.preventDefault();
  $("loginError").textContent = "Ստուգվում է...";
  try {
    const r = await fetch("/.netlify/functions/login", {
      method: "POST", headers: {"Content-Type":"application/json"},
      body: JSON.stringify({username:$("loginName").value, password:$("loginPassword").value})
    });
    const data = await r.json();
    if (!r.ok) throw new Error(data.error || "Մուտքը չհաջողվեց։");
    $("loginForm").classList.add("hidden");
    $("adminControls").classList.remove("hidden");
    role = "admin";
    $("loginError").textContent = "";
  } catch(err) { $("loginError").textContent = err.message; }
});

async function getToken(wantedRole, name="") {
  const r = await fetch("/.netlify/functions/token", {
    method:"POST", headers:{"Content-Type":"application/json"},
    body:JSON.stringify({role:wantedRole,name})
  });
  const data = await r.json();
  if (!r.ok) throw new Error(data.error || "Չհաջողվեց միանալ։");
  return data;
}

function attachTrack(track, element) {
  const node = track.attach();
  node.autoplay = true; node.playsInline = true;
  element.replaceChildren(node);
}
function addMessage(name, message) {
  const box = $("chatMessages");
  if (box.querySelector(".empty-chat")) box.innerHTML = "";
  const item = document.createElement("div"); item.className = "message";
  const who = document.createElement("strong"); who.textContent = name;
  const msg = document.createElement("span"); msg.textContent = message;
  item.append(who,msg); box.append(item); box.scrollTop = box.scrollHeight;
}
function setupRoom(r) {
  r.on(RoomEvent.TrackSubscribed, (track, publication, participant) => {
    if (track.kind === Track.Kind.Video) { attachTrack(track, $("remoteVideo")); liveConnected = true; $("videoPlaceholder").classList.add("hidden"); }
    if (track.kind === Track.Kind.Audio) attachTrack(track, $("remoteVideo"));
  });
  r.on(RoomEvent.TrackUnsubscribed, track => {
    track.detach().forEach(el => el.remove());
    if (track.kind === Track.Kind.Video) { liveConnected = false; $("videoPlaceholder").classList.remove("hidden"); }
  });
  r.on(RoomEvent.DataReceived, (payload, participant) => {
    try {
      const data = JSON.parse(new TextDecoder().decode(payload));
      if (data.type === "chat" && typeof data.message === "string") addMessage(String(data.name || "Հյուր"), data.message);
    } catch {}
  });
  r.on(RoomEvent.Disconnected, () => {
    liveConnected = false; $("remoteVideo").replaceChildren(); $("videoPlaceholder").classList.remove("hidden");
    $("connectionLabel").textContent = "ԿԱՊԸ ԱՎԱՐՏՎԵԼ Է";
  });
}

async function connectViewer() {
  if (room) await room.disconnect();
  const data = await getToken("viewer", viewerName);
  room = new Room(); setupRoom(room);
  await room.connect(data.url, data.token);
  $("connectionLabel").textContent = "ՄԻԱՑՎԱԾ Է";
  $("chatInput").disabled = false; $("sendChat").disabled = false;
}
$("joinChat").onclick = async () => {
  viewerName = $("viewerName").value.trim().slice(0,24) || "Հյուր";
  $("chatLogin").classList.add("hidden");
  try { await connectViewer(); }
  catch(err) { $("chatLogin").classList.remove("hidden"); $("chatLogin").insertAdjacentHTML("beforeend", `<p class="video-error"></p>`); $("chatLogin").querySelector(".video-error").textContent = err.message; }
};

$("chatForm").addEventListener("submit", async e => {
  e.preventDefault();
  const message = $("chatInput").value.trim();
  if (!message || !room || room.state !== "connected") return;
  const payload = new TextEncoder().encode(JSON.stringify({type:"chat",name:viewerName,message}));
  try {
    await room.localParticipant.publishData(payload, { reliable:true });
    addMessage(viewerName, message);
    $("chatInput").value = "";
  } catch {}
});

$("startLive").onclick = async () => {
  $("startLive").disabled = true;
  try {
    if (room) await room.disconnect();
    const data = await getToken("admin");
    room = new Room(); setupRoom(room);
    await room.connect(data.url, data.token);
    const tracks = await createLocalTracks({audio:true,video:{facingMode:"environment"}});
    for (const track of tracks) await room.localParticipant.publishTrack(track);
    $("connectionLabel").textContent = "ԴՈՒ ԵԹԵՐՈՒՄ ԵՍ";
    $("videoPlaceholder").classList.add("hidden");
    const localVideo = tracks.find(t => t.kind === Track.Kind.Video);
    if (localVideo) attachTrack(localVideo, $("remoteVideo"));
    liveConnected = true;
    await refreshStatus();
  } catch(err) { alert("Չհաջողվեց միացնել եթերը․ " + err.message); }
  finally { $("startLive").disabled = false; }
};
$("stopLive").onclick = async () => {
  if (room) { await room.disconnect(); room = null; }
  liveConnected = false; $("remoteVideo").replaceChildren(); $("videoPlaceholder").classList.remove("hidden");
  $("connectionLabel").textContent = "ԵԹԵՐԸ ԱՆՋԱՏՎԱԾ Է";
  await refreshStatus();
};
$("logout").onclick = async () => {
  if (room) { await room.disconnect(); room = null; }
  await fetch("/.netlify/functions/logout", {method:"POST"});
  $("adminControls").classList.add("hidden");
  $("loginForm").classList.remove("hidden");
  $("loginPassword").value = "";
  role = "viewer";
};
