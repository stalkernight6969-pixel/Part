// Particle bust: cyan contour rings, amber core, drifting dust, glowing orb.
let mode = 'idle', outLvl = 0, inLvl = 0;
export function setFaceState(m, out = 0, inp = 0) { mode = m; outLvl = out; inLvl = inp; }

const P = [], CORE = [], DUST = [], backIdx = [];
const add = (x, y, z, nx, ny, nz, jw, kind) => {
  const l = Math.hypot(nx, ny, nz) || 1;
  P.push({ x, y, z, nx: nx / l, ny: ny / l, nz: nz / l, jw, kind, ph: Math.random() * 6.283 });
};
const inHead = (x, y, z) => (x / .54) ** 2 + ((y + .6) / .78) ** 2 + (z / .66) ** 2 < 1;

// head
for (let i = 1; i < 48; i++) {
  const lat = -Math.PI / 2 + i / 48 * Math.PI, yy = Math.sin(lat), rr = Math.cos(lat), n = Math.max(8, Math.round(rr * 100));
  for (let j = 0; j < n; j++) {
    const a = j / n * 6.283 + (i % 2) * .04, ca = Math.cos(a), sa = Math.sin(a), f = Math.max(0, sa);
    let x = rr * ca * .54, z = rr * sa * .66, y = yy * .78 - .6;
    if (sa < 0 && yy < .35) z *= 1.13;
    if (yy > .18) { const k = 1 - .36 * (yy - .18) / .82; x *= k; if (sa < 0) z *= 1 - .45 * (yy - .18); }
    if (sa < 0 && yy > .05) y -= .3 * (yy - .05) * (-sa);
    if (yy > .05) z += .1 * f * (yy - .05);
    z += .21 * Math.exp(-(x * x) / .0035) * Math.exp(-((yy - .1) ** 2) / .02) * f ** 3;   // nose
    z += .07 * Math.exp(-((yy + .22) ** 2) / .008) * f ** 4;                             // brow
    z -= .08 * Math.exp(-((Math.abs(x) - .17) ** 2) / .005 - ((yy + .08) ** 2) / .006) * f; // eyes
    z += .05 * Math.exp(-((yy - .42) ** 2) / .004 - (x * x) / .02) * f ** 2;             // lips
    z += .11 * Math.exp(-((yy - .66) ** 2) / .015 - (x * x) / .025) * f ** 2;            // chin
    const jw = yy > .36 && f > .3 ? (yy - .36) / .64 * f : 0;
    add(x, y, z, ca, yy, sa, jw, 0);
    if (sa < .1 && yy < .45 && yy > -.7) backIdx.push(P.length - 1);
  }
}
// neck
for (let i = 0; i < 15; i++) {
  const y = i * .04;
  for (let j = 0; j < 36; j++) {
    const a = j / 36 * 6.283, x = .17 * Math.cos(a), z = .16 * Math.sin(a) - .2 + y * .16;
    if (!inHead(x, y, z)) add(x, y, z, Math.cos(a), 0, Math.sin(a), 0, 1);
  }
}
// shoulders
for (let k = 0; k < 12; k++) {
  const rx = .2 + 1.02 * (1 - Math.exp(-k / 1.9)), rz = .16 + .3 * rx, y = .52 + k * .06, n = Math.round(rx * 80);
  for (let j = 0; j < n; j++) {
    const a = j / n * 6.283;
    add(rx * Math.cos(a), y + .05 * Math.abs(Math.cos(a)) * (k < 4 ? 1 : 0), rz * Math.sin(a) - .08, Math.cos(a), .3, Math.sin(a), 0, 2);
  }
}
const g = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
for (let i = 0; i < 650; i++) CORE.push({ x: g() * .22, y: g() * .22, z: g() * .2, ph: Math.random() * 6.283 });
const spawn = (d) => {
  const p = P[backIdx[(Math.random() * backIdx.length) | 0]];
  d.bx = p.x; d.by = p.y; d.bz = p.z;
  d.vx = .12 + Math.random() * .35; d.vy = -.05 - Math.random() * .12; d.vz = -.05 - Math.random() * .2;
  d.life = 0; d.max = 2 + Math.random() * 4;
};
for (let i = 0; i < 480; i++) { const d = {}; spawn(d); d.life = Math.random() * d.max; DUST.push(d); }

export function startFace(cv, stage, tick) {
  const ctx = cv.getContext('2d');
  let W = 0, H = 0, dpr = 1, yaw = -.95, last = performance.now(), amp = 0, think = 0, listen = 0, hear = 0;
  const fit = () => { const r = cv.getBoundingClientRect(); dpr = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; };
  new ResizeObserver(fit).observe(stage);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function frame(now) {
    tick && tick();
    const t = now / 1000, dt = Math.min(.05, (now - last) / 1000); last = now;
    const target = mode === 'speaking' ? Math.max(outLvl, .12) : outLvl * .5;
    amp += (target - amp) * (target > amp ? .45 : .18);
    think += ((mode === 'connecting' ? 1 : 0) - think) * .06;
    listen += ((mode === 'listening' ? 1 : 0) - listen) * .08;
    hear += (inLvl - hear) * .3;
    const yawT = -.95 + .25 * Math.sin(t * .21) + listen * .55 + amp * .08 * Math.sin(t * 2.3);
    yaw += (yawT - yaw) * .03; if (reduce) yaw = -.9;
    const pitch = .05 * Math.sin(t * .37) + amp * .06 * Math.sin(t * 5) - listen * .06 - hear * .04;
    const cyw = Math.cos(yaw), syw = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    const s = Math.min(W * .55, H * .34), cx = W / 2, cy = H * .52, F = 3.2;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    ctx.fillStyle = '#03060c'; ctx.fillRect(0, 0, W, H);
    const bg = ctx.createRadialGradient(cx, cy - s * .4, 0, cx, cy - s * .4, s * 1.8);
    bg.addColorStop(0, 'rgba(20,70,110,' + (.22 + amp * .25) + ')'); bg.addColorStop(1, 'rgba(3,6,12,0)');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';

    const proj = (x, y, z) => {
      const x1 = x * cyw + z * syw, z1 = -x * syw + z * cyw, y2 = y * cp - z1 * sp, z2 = y * sp + z1 * cp, k = F / (F - z2);
      return [cx + x1 * k * s, cy + y2 * k * s, z2];
    };
    const scan = -1.4 + ((t * .6) % 1) * 2.6, breathe = reduce ? 0 : .008 * Math.sin(t * 1.6);

    ctx.fillStyle = '#4cc9ff';
    for (const p of P) {
      const d = breathe + amp * .045 * Math.sin(t * 11 - p.y * 14 + p.ph * .3) + listen * (.008 + hear * .03) * Math.sin(t * 4 + p.ph);
      const x = p.x + p.nx * d, y = p.y + p.ny * d + p.jw * amp * .09, z = p.z + p.nz * d;
      const [X, Y, Z] = proj(x, y, z);
      const vz = Math.abs(-p.nx * syw + p.nz * cyw);
      let a = .12 + .45 * Math.max(0, (Z + .8) / 1.6) + .5 * (1 - vz) ** 2;
      if (p.kind === 2) a *= Math.max(0, Math.min(1, (1.18 - p.y) / .45));
      if (listen > .05 && Math.abs(p.y - scan) < .05) a = Math.min(1, a + .6 * listen);
      ctx.globalAlpha = a * .75;
      const sz = p.kind === 2 ? 1.1 : 1.35 + amp * .6;
      ctx.fillRect(X, Y, sz, sz);
    }
    ctx.fillStyle = '#ff9a3c';
    const rot = t * (.5 + think * 3.2 + amp * 1.5), cr = Math.cos(rot), sr = Math.sin(rot);
    for (const c of CORE) {
      const j = .012 * (1 + think * 3 + amp * 2) * Math.sin(t * 3 + c.ph), x = c.x * cr + c.z * sr + j, z = -c.x * sr + c.z * cr;
      const [X, Y] = proj(x, c.y - .62 + j, z + .02);
      ctx.globalAlpha = .22 + .45 * amp + .3 * think + .1 * Math.sin(t * 2 + c.ph);
      ctx.fillRect(X, Y, 1.5, 1.5);
    }
    ctx.fillStyle = '#8fdcff';
    for (const d of DUST) {
      d.life += dt * (1 + amp * 2.5); if (d.life > d.max) spawn(d);
      const L = d.life, [X, Y] = proj(d.bx + d.vx * L, d.by + d.vy * L, d.bz + d.vz * L);
      ctx.globalAlpha = .55 * (1 - L / d.max); ctx.fillRect(X, Y, 1.1, 1.1);
    }
    const [ox, oy] = proj(0, .74, .34), orr = s * (.055 + amp * .08 + hear * .03 + listen * .01 * Math.sin(t * 6));
    ctx.globalAlpha = 1;
    const og = ctx.createRadialGradient(ox, oy, 0, ox, oy, orr * 3);
    og.addColorStop(0, 'rgba(230,250,255,.95)'); og.addColorStop(.18, 'rgba(76,201,255,.8)'); og.addColorStop(1, 'rgba(76,201,255,0)');
    ctx.fillStyle = og; ctx.beginPath(); ctx.arc(ox, oy, orr * 3, 0, 6.283); ctx.fill();
    if (listen > .05) {
      ctx.strokeStyle = '#7dffb3'; ctx.lineWidth = 1.2;
      for (let i = 0; i < 3; i++) {
        const q = (t * .8 + i / 3) % 1;
        ctx.globalAlpha = listen * (1 - q) * (.4 + hear * .6);
        ctx.beginPath(); ctx.arc(ox, oy, orr * (1 + q * 5), 0, 6.283); ctx.stroke();
      }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
