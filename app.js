// Part — particle-face voice assistant.
// Brain: Claude (set inside the ElevenLabs agent). Voice: ElevenLabs.
const CLIENT_URL = 'https://cdn.jsdelivr.net/npm/@elevenlabs/client/+esm';
import { setFaceState, startFace } from './face.js';

const AGENT_ID = 'agent_3601m8jz9r6sepds6n80tmn9wyje';

const $ = (id) => document.getElementById(id);
const app = $('app'), callBtn = $('call'), callTxt = $('callTxt'), msg = $('msg'), tx = $('tx');
let convo = null, mode = 'idle', wakeLock = null;

const LABEL = { idle: 'Ready', connecting: 'Connecting…', listening: 'Listening', speaking: 'Speaking' };
function setMode(m) {
  mode = m; app.dataset.mode = m; $('status').textContent = LABEL[m] || m;
  const live = m !== 'idle';
  callBtn.classList.toggle('end', live);
  callTxt.textContent = live ? 'End call' : 'Call Part';
}

function addLine(role, text) {
  if (!text) return;
  const p = document.createElement('p');
  p.className = role === 'user' ? 'u' : 'a';
  p.textContent = (role === 'user' ? 'You: ' : 'Part: ') + text;
  tx.append(p);
  while (tx.children.length > 60) tx.firstChild.remove();
  tx.scrollTop = tx.scrollHeight;
}

$('txBtn').onclick = () => {
  const on = !tx.classList.contains('on');
  tx.classList.toggle('on', on);
  $('txBtn').setAttribute('aria-pressed', String(on));
  try { localStorage.setItem('part.tx', on ? '1' : '0'); } catch {}
};
try { if (localStorage.getItem('part.tx') === '1') $('txBtn').click(); } catch {}

async function keepAwake(on) {
  try {
    if (on && 'wakeLock' in navigator) wakeLock = await navigator.wakeLock.request('screen');
    else if (!on && wakeLock) { await wakeLock.release(); wakeLock = null; }
  } catch {}
}

async function startCall() {
  setMode('connecting'); msg.textContent = 'Connecting to Part…'; callBtn.disabled = true;
  try {
    await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch {
    setMode('idle'); callBtn.disabled = false;
    msg.textContent = 'Part needs your microphone. Allow it in Chrome’s site settings and try again.';
    return;
  }
  try {
    const { Conversation } = await import(CLIENT_URL);
    convo = await Conversation.startSession({
      agentId: AGENT_ID,
      connectionType: 'webrtc',
      onConnect: () => { msg.textContent = ''; keepAwake(true); },
      onDisconnect: () => { convo = null; setMode('idle'); keepAwake(false); msg.textContent = 'Call ended. Tap Call Part to talk again.'; },
      onModeChange: ({ mode: m }) => setMode(m === 'speaking' ? 'speaking' : 'listening'),
      onMessage: (m) => addLine(m.source === 'user' || m.role === 'user' ? 'user' : 'ai', m.message),
      onError: (e) => { msg.textContent = 'Something went wrong: ' + (e && e.message ? e.message : String(e)); },
      onStatusChange: ({ status }) => { if (status === 'connecting') setMode('connecting'); },
    });
    if (mode === 'connecting') setMode('listening');
  } catch (e) {
    convo = null; setMode('idle');
    msg.textContent = 'Couldn’t reach Part. Check your internet and try again.';
    console.error(e);
  }
  callBtn.disabled = false;
}

async function endCall() {
  const c = convo; convo = null;
  try { await c?.endSession(); } catch {}
  setMode('idle'); keepAwake(false);
}

callBtn.onclick = () => (convo || mode !== 'idle' ? endCall() : startCall());

// Drive the face from real audio every frame.
startFace($('cv'), $('stage'), () => {
  let out = 0, inp = 0;
  if (convo) {
    try { out = convo.getOutputVolume() || 0; } catch {}
    try { inp = convo.getInputVolume() || 0; } catch {}
  }
  setFaceState(mode, Math.min(1, out * 2.4), Math.min(1, inp * 2.4));
});

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
