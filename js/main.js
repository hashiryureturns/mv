/* The hall: a dark room you walk through. Station 0 is the door, 1..N are the works, N+1 is About. */
import * as THREE from '../vendor/three.module.min.js';

const $ = (q, el = document) => el.querySelector(q);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const pad2 = n => String(n).padStart(2, '0');

const SITE = window.SITE || {};
const MEDIA = window.MEDIA || {};
const WORKS = (window.WORKS || []).map(w => ({
  poster: `assets/posters/${w.id}.jpg`,
  loop: `assets/loops/${w.id}.mp4`,
  accent: MEDIA[w.id]?.accent || '#c9a45c',
  ...w,
}));
const N = WORKS.length, END = N + 1;
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

const TOUCH = matchMedia('(hover: none)').matches;
const START = w => w.startAt ?? 0;
const S = { muted: false, s: 0, target: 0, anchor: 0, focus: -1, lastInput: 0, narrow: false, SP: 22, sheet: null, auto: false, mx: 0, my: 0, hover: -1 };

/* ------------------------------------------------------------------ page text */
$('#brandName').textContent = $('#heroName').textContent = $('#aboutName').textContent = SITE.name || '';
$('#brandJp').textContent = $('#heroJp').textContent = SITE.nameJp || '';
$('#heroKicker').textContent = SITE.kicker || '';
$('#heroLead').textContent = `${N} songs, each with a world of its own.`;
$('#aboutText').textContent = SITE.about || '';
$('#year').textContent = new Date().getFullYear();
$('#aboutLinks').innerHTML = (SITE.links || []).map(l => `<li><a href="${l.url}" target="_blank" rel="noopener">${l.label}</a></li>`).join('');

const rail = $('#rail');
for (let k = 0; k <= END; k++) {
  const b = document.createElement('button');
  b.innerHTML = '<i></i>';
  b.title = k === 0 ? 'Top' : k === END ? 'About' : WORKS[k - 1].title;
  b.setAttribute('aria-label', b.title);
  b.onclick = () => go(k);
  rail.append(b);
}

const grid = $('#indexGrid');
WORKS.forEach((w, i) => {
  const b = document.createElement('button');
  b.className = 'card'; b.style.setProperty('--c', w.accent);
  b.innerHTML = `<img src="${w.poster}" alt="" loading="lazy"><span>${pad2(i + 1)} · ${w.label}</span><b></b>`;
  $('b', b).textContent = w.title;
  b.onclick = () => { if (GL_OK) { closeSheet(); go(i + 1, true); } else openTheater(i); };
  grid.append(b);
});

/* ------------------------------------------------------------------ three */
const FOV = 45, TAN = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
const PW = 6.4, PH = 3.6, EYE = 2.0, GAP = 0.3;
const UP = new THREE.Vector3(0, 1, 0);
const C = new THREE.Vector3(), T = new THREE.Vector3(), R = new THREE.Vector3(), _a = new THREE.Vector3(), _b = new THREE.Vector3();
const path = (s, out) => out.set(Math.sin(s * 0.9) * 3.2, EYE, -s * S.SP);
const tangent = (s, out) => { path(s + 0.01, _a); path(s - 0.01, _b); return out.copy(_a).sub(_b).normalize(); };

let renderer, scene, camera, GL_OK = true;
try {
  renderer = new THREE.WebGLRenderer({ canvas: $('#gl'), antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.setClearColor(0x08070a, 1);   // opaque: additive glows on a see-through canvas show a stepped rim
} catch (e) { GL_OK = false; document.body.classList.add('no-gl'); }

const PANEL_VS = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`;
const PANEL_FS = `
varying vec2 vUv;
uniform sampler2D uTex; uniform float uTexAspect, uPanelAspect, uBright, uAlpha, uHover, uMirror;
void main(){
  float r = uTexAspect / uPanelAspect;
  vec2 sc = r > 1. ? vec2(1. / r, 1.) : vec2(1., r);
  vec2 uv = (vUv - .5) * sc * (1. - .035 * uHover) + .5;
  vec3 col = texture2D(uTex, uv).rgb * uBright;
  float a = uAlpha;
  // the copy under the floor: brightest where it meets the picture, gone a little way down
  if (uMirror > .5) a *= .24 * pow(1. - vUv.y, 2.6);
  gl_FragColor = vec4(col, a);
  #include <colorspace_fragment>
}`;

const panels = [];
let decor, glowTex, hasBuilt = false;

function makeGlow() {
  // a soft disc whose edge eases to nothing; a straight ramp shows as a rim on black
  const n = 256, c = document.createElement('canvas'); c.width = c.height = n;
  const g = c.getContext('2d'), img = g.createImageData(n, n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const r = Math.hypot(x - n / 2 + .5, y - n / 2 + .5) / (n / 2), i = (y * n + x) * 4;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = 255;
    img.data[i + 3] = 255 * .75 * Math.pow(Math.max(0, 1 - r), 2.6);
  }
  g.putImageData(img, 0, 0);
  return new THREE.CanvasTexture(c);
}

function frameLines(color) {
  // a thin frame a little outside the picture, with longer ticks at the corners
  const m = 0.14, x = PW / 2 + m, y = PH / 2 + m, t = 0.5, o = 0.1;
  const pts = [-x, -y, x, -y, x, -y, x, y, x, y, -x, y, -x, y, -x, -y];
  for (const [sx, sy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    pts.push(sx * (x + o), sy * (y + o), sx * (x + o - t), sy * (y + o), sx * (x + o), sy * (y + o), sx * (x + o), sy * (y + o - t));
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts.flatMap((v, i) => i % 2 ? [v, 0] : [v]), 3));
  return new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0, depthWrite: false }));
}

function build(onProgress) {
  scene = new THREE.Scene(); scene.fog = new THREE.FogExp2(0x08070a, 0.017);
  camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 500);
  glowTex = makeGlow();
  const loader = new THREE.TextureLoader();
  let loaded = 0;
  const geo = new THREE.PlaneGeometry(PW, PH);

  const jobs = WORKS.map((w, i) => new Promise(res => {
    const done = tex => {
      if (tex) { tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; }
      w._tex = tex || new THREE.Texture(); w._aspect = tex ? tex.image.width / tex.image.height : 16 / 9;
      onProgress(++loaded / N); res();
    };
    loader.load(w.poster, done, undefined, () => done(null));
  }));

  return Promise.all(jobs).then(() => {
    WORKS.forEach((w, i) => {
      const color = new THREE.Color(w.accent);
      const U = {
        uTex: { value: w._tex }, uTexAspect: { value: w._aspect }, uPanelAspect: { value: PW / PH },
        uBright: { value: .3 }, uAlpha: { value: 0 }, uHover: { value: 0 }, uMirror: { value: 0 },
      };
      const mat = new THREE.ShaderMaterial({ vertexShader: PANEL_VS, fragmentShader: PANEL_FS, uniforms: U, transparent: true, depthWrite: false });
      const mesh = new THREE.Mesh(geo, mat); mesh.userData.i = i; mesh.renderOrder = 3;
      const mirror = new THREE.Mesh(geo, new THREE.ShaderMaterial({
        vertexShader: PANEL_VS, fragmentShader: PANEL_FS, transparent: true, depthWrite: false, side: THREE.DoubleSide,
        uniforms: { ...U, uMirror: { value: 1 } },
      }));
      // the floor is a hand's width under the picture, wherever the picture hangs
      mirror.scale.y = -1; mirror.position.y = -(PH + 2 * GAP); mirror.renderOrder = 2;
      const frame = frameLines(color); frame.renderOrder = 0;
      const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
      glow.scale.set(PW * 2.7, PH * 2.9, 1); glow.position.z = -0.6; glow.renderOrder = 1;
      const pool = new THREE.Mesh(new THREE.PlaneGeometry(PW * 2.6, PW * 1.5),
        new THREE.MeshBasicMaterial({ map: glowTex, color, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
      pool.rotation.x = -Math.PI / 2; pool.position.set(0, -(PH / 2 + GAP), 1.2); pool.renderOrder = 1;
      const group = new THREE.Group(); group.add(glow, pool, mirror, mesh, frame); scene.add(group);
      panels.push({ w, i, k: i + 1, side: i % 2 ? -1 : 1, group, mesh, mirror, frame, glow, pool, U, base: new THREE.Vector3(), R: new THREE.Vector3(), hover: 0 });
    });
    hasBuilt = true; layout();
  });
}

/* Where each picture hangs depends on the window's shape, so this runs again on every resize. */
function layout() {
  const w = innerWidth, h = innerHeight, aspect = w / h;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(w, h, false);
  camera.aspect = aspect; camera.updateProjectionMatrix();
  S.narrow = aspect < 0.9;
  let dist, off, lift;
  if (S.narrow) { dist = PW / (0.9 * 2 * TAN * aspect); off = 0; lift = 0.4 * dist * TAN; }
  else { dist = Math.max(PW / (0.47 * 2 * TAN * aspect), PH / (0.62 * 2 * TAN)); off = 0.45 * dist * TAN * aspect; lift = 0.03 * dist; }
  S.SP = Math.max(22, dist * 2.1);

  for (const p of panels) {
    const side = S.narrow ? 0 : p.side;
    path(p.k, C); tangent(p.k, T); R.crossVectors(T, UP).normalize();
    p.base.copy(C).addScaledVector(T, dist).addScaledVector(R, side * off); p.base.y = EYE + lift;
    p.R.copy(R);
    p.group.rotation.set(0, Math.atan2(C.x - p.base.x, C.z - p.base.z) + side * 0.14, 0);
  }
  buildDecor();
  if (S.focus > 0 && S.focus <= N) document.body.dataset.side = panels[S.focus - 1].side > 0 && !S.narrow ? 'right' : 'left';
}

/* Threads hanging from the dark, each with a bead of light at its end, and dust in the air. */
function buildDecor() {
  if (decor) { scene.remove(decor); decor.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); }
  decor = new THREE.Group();
  const len = (END + 1) * S.SP + 60, rnd = (a, b) => a + Math.random() * (b - a);
  const lines = [], beads = [], dust = [];
  const count = Math.round(len / 1.6);
  for (let i = 0; i < count; i++) {
    const z = 30 - Math.random() * len, s = -z / S.SP, cx = Math.sin(s * 0.9) * 3.2;
    const x = cx + (Math.random() < .5 ? -1 : 1) * rnd(7.5, 26), y = rnd(1.2, 7.5);
    lines.push(x, 16, z, x, y, z); beads.push(x, y, z);
  }
  for (let i = 0; i < count * 6; i++) dust.push(rnd(-24, 24), rnd(0, 9), 30 - Math.random() * len);
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(lines, 3));
  decor.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0xc9a45c, transparent: true, opacity: .2, depthWrite: false })));
  const points = (arr, size, opacity, color) => {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3));
    const m = new THREE.Points(g, new THREE.PointsMaterial({ map: glowTex, size, color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending }));
    m.frustumCulled = false; return m;
  };
  decor.add(points(beads, .5, .9, 0xe8c887));
  decor.userData.dust = points(dust, .09, .5, 0xf1ece2); decor.add(decor.userData.dust);
  scene.add(decor);
}

/* ------------------------------------------------------------------ the loop a picture plays while you stand in front of it */
const vid = document.createElement('video');
vid.muted = true; vid.loop = true; vid.playsInline = true; vid.preload = 'auto';
let vidPanel = null, vidTex = null, vidTimer = 0;

function stopLoop() {
  clearTimeout(vidTimer);
  if (!vidPanel) return;
  vid.pause();
  vidPanel.U.uTex.value = vidPanel.w._tex; vidPanel.U.uTexAspect.value = vidPanel.w._aspect;
  if (vidTex) { vidTex.dispose(); vidTex = null; }
  vidPanel = null;
}
function startLoop(p) {
  stopLoop();
  if (!p.w.loop || S.sheet) return;
  vidTimer = setTimeout(() => {
    vidPanel = p; vid.src = p.w.loop;
    // swap the poster for the video only once a frame has really been drawn, or the picture blinks black
    const swap = () => {
      if (vidPanel !== p || vidTex || vid.readyState < 2) return;
      vidTex = new THREE.VideoTexture(vid); vidTex.colorSpace = THREE.SRGBColorSpace;
      p.U.uTex.value = vidTex; p.U.uTexAspect.value = vid.videoWidth / vid.videoHeight || p.w._aspect;
    };
    vid.ontimeupdate = () => { if (vid.currentTime > 0.05) swap(); };
    vid.play().catch(() => {});
  }, 350);
}

/* ------------------------------------------------------------------ hover: the real video, with sound, on the panel
   A YouTube player is laid over the panel and warped to the four corners the panel projects to on screen.
   It takes no pointer events, so the canvas under it still gets the hover and the click. */
const HV = { i: -1, want: -1, since: 0, player: null, on: false, W: 1280, H: 720 };
const hoverStage = $('#hoverStage');
hoverStage.style.width = HV.W + 'px'; hoverStage.style.height = HV.H + 'px';
const activated = () => navigator.userActivation ? navigator.userActivation.hasBeenActive : true;
const silent = () => S.muted || !activated();

function stopHover() {
  if (HV.i < 0) return;
  try { HV.player?.destroy(); } catch (e) {}
  HV.player = null; HV.i = -1; HV.on = false;
  hoverStage.classList.remove('on'); hoverStage.innerHTML = '';
}
async function startHover(i) {
  stopHover(); HV.i = i;
  const w = WORKS[i], holder = document.createElement('div'); hoverStage.append(holder);
  const YT = await loadYT();
  if (!YT || HV.i !== i || S.sheet) return;
  HV.player = new YT.Player(holder, {
    host: 'https://www.youtube-nocookie.com', videoId: w.yt, width: HV.W, height: HV.H,
    playerVars: { autoplay: 1, start: Math.floor(START(w)), controls: 0, disablekb: 1, fs: 0, rel: 0, playsinline: 1, iv_load_policy: 3, mute: silent() ? 1 : 0 },
    events: {
      onReady: e => { noCaptions(e.target); e.target.setVolume(40); silent() ? e.target.mute() : e.target.unMute(); e.target.playVideo(); },
      onStateChange: e => {
        if (HV.i !== i) return;
        // the player's own title bar shows for a moment when it starts; wait it out before showing the picture
        if (e.data === 1) noCaptions(e.target);
        if (e.data === 1 && !HV.on) { HV.on = true; if (vidPanel?.i === i) vid.currentTime = 0; setTimeout(() => HV.i === i && hoverStage.classList.add('on'), 600); }
        if (e.data === 0) { e.target.seekTo(START(w), true); e.target.playVideo(); }   // loop instead of showing suggestions
      },
    },
  });
}

/* The viewer's own caption setting follows them into embeds; the hover player is too small for it.
   Captions load only once playback starts, so this is called again then. */
function noCaptions(pl) {
  try { pl.unloadModule('captions'); pl.unloadModule('cc'); pl.setOption('captions', 'track', {}); } catch (e) {}
}

/* Projective map from the player's rectangle onto the quad the panel covers (corners clockwise from top left). */
function quadMatrix(q, W, H) {
  const [x0, y0, x1, y1, x2, y2, x3, y3] = q;
  const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3;
  const den = dx1 * dy2 - dx2 * dy1;
  const g = (dx3 * dy2 - dx2 * dy3) / den, h = (dx1 * dy3 - dx3 * dy1) / den;
  const a = x1 - x0 + g * x1, b = x3 - x0 + h * x3, d = y1 - y0 + g * y1, e = y3 - y0 + h * y3;
  return `matrix3d(${a / W},${d / W},0,${g / W},${b / H},${e / H},0,${h / H},0,0,1,0,${x0},${y0},0,1)`;
}
const _p = new THREE.Vector3();
function screenQuad(p) {
  camera.updateMatrixWorld(); camera.matrixWorldInverse.copy(camera.matrixWorld).invert();
  const q = [];
  for (const [x, y] of [[-PW / 2, PH / 2], [PW / 2, PH / 2], [PW / 2, -PH / 2], [-PW / 2, -PH / 2]]) {
    _p.set(x, y, 0.01).applyMatrix4(p.mesh.matrixWorld).project(camera);
    if (_p.z > 1) return null;
    q.push((_p.x * .5 + .5) * innerWidth, (-_p.y * .5 + .5) * innerHeight);
  }
  return q;
}

function updateHover(now) {
  if (TOUCH) return;
  const f = S.focus - 1;
  const want = !S.sheet && f >= 0 && f < N && S.hover === f && Math.abs(S.s - S.focus) < .3 ? f : -1;
  if (want !== HV.want) { HV.want = want; HV.since = now; }
  if (want < 0 && HV.i >= 0 && now - HV.since > 260) stopHover();
  if (want >= 0 && HV.i !== want && now - HV.since > 200) startHover(want);
  if (HV.i < 0) return;
  const p = panels[HV.i]; p.group.updateMatrixWorld(true);
  const q = screenQuad(p);
  if (!q) return hoverStage.classList.remove('on');
  hoverStage.style.transform = quadMatrix(q, HV.W, HV.H);
  return q;
}

/* ------------------------------------------------------------------ ambient: the playing video's colours over the room */
const AMB = !TOUCH && !REDUCED && innerWidth >= 900;
const ambEl = $('#ambient'), thAmbEl = $('#thAmbient');
const ambCtx = ambEl.getContext('2d'), thAmbCtx = thAmbEl.getContext('2d');
const thVid = document.createElement('video');            // the theater can't read YouTube's pixels, so it follows the work's loop
thVid.muted = true; thVid.loop = true; thVid.playsInline = true;
let ambT = 0;
function ambDraw(ctx, v, now) {
  if (v.readyState < 2 || !v.videoWidth) return;
  // a slow drift over the frame, each frame laid over the last at low alpha so the colour flows rather than cuts
  const vw = v.videoWidth, vh = v.videoHeight, z = 1.15 + .08 * Math.sin(now * .00025), sw = vw / z, sh = vh / z;
  const sx = (vw - sw) * (.5 + .5 * Math.sin(now * .00017)), sy = (vh - sh) * (.5 + .5 * Math.cos(now * .00021));
  ctx.globalAlpha = .3; ctx.drawImage(v, sx, sy, sw, sh, 0, 0, 64, 36);
}
function updateAmbient(now, q) {
  if (!AMB) return;
  const live = !S.sheet && vidPanel && vidTex && !vid.paused;
  ambEl.classList.toggle('dim', !!live && !q); ambEl.classList.toggle('on', !!live && !!q);
  const th = S.sheet === 'theater' && thVid.readyState >= 2;
  thAmbEl.classList.toggle('on', th);
  if (live) {
    const qq = q || screenQuad(vidPanel);
    if (qq) {
      const xs = [qq[0], qq[2], qq[4], qq[6]], ys = [qq[1], qq[3], qq[5], qq[7]], st = ambEl.style;
      // the canvas is 112% of the window, offset by 6%, so screen positions are mapped into its box
      const bx = v => ((v + innerWidth * .06) / 1.12).toFixed(0) + 'px', by = v => ((v + innerHeight * .06) / 1.12).toFixed(0) + 'px';
      st.setProperty('--cx', bx((Math.min(...xs) + Math.max(...xs)) / 2)); st.setProperty('--cy', by((Math.min(...ys) + Math.max(...ys)) / 2));
      st.setProperty('--rx', ((Math.max(...xs) - Math.min(...xs)) / 2 / 1.12).toFixed(0) + 'px');
      st.setProperty('--ry', ((Math.max(...ys) - Math.min(...ys)) / 2 / 1.12).toFixed(0) + 'px');
    }
  }
  if (now - ambT < 60) return; ambT = now;
  if (live) ambDraw(ambCtx, vid, now);
  if (th) ambDraw(thAmbCtx, thVid, now);
}

/* ------------------------------------------------------------------ sound: browsers allow it only after a click or a key */
const btnSound = $('#btnSound');
$('#enter').onclick = () => { S.muted = false; btnSound.dataset.ready = 1; $('#loader').classList.add('done'); paintSound(); };
$('#enterQuiet').onclick = () => { S.muted = true; btnSound.dataset.ready = 1; $('#loader').classList.add('done'); paintSound(); };
function paintSound() {
  const on = !silent();
  btnSound.setAttribute('aria-pressed', on);
  btnSound.textContent = !activated() ? 'Sound: click to enable' : on ? 'Sound on' : 'Sound off';
  if (HV.player?.mute) on ? HV.player.unMute() : HV.player.mute();
}
btnSound.onclick = () => { if (btnSound.dataset.ready) S.muted = !S.muted; else S.muted = false; btnSound.dataset.ready = 1; paintSound(); };
addEventListener('pointerdown', () => setTimeout(paintSound), true);
addEventListener('keydown', () => setTimeout(paintSound), true);
if (TOUCH) btnSound.hidden = true; else paintSound();

/* ------------------------------------------------------------------ moving */
function go(k, jump = false) {
  S.target = S.anchor = clamp(k, 0, END);
  if (jump || REDUCED) S.s = S.target;
  S.lastInput = 0;
}

function setFocus(i) {
  if (i === S.focus) return;
  S.focus = i;
  const body = document.body, isWork = i >= 1 && i <= N;
  body.dataset.station = i === 0 ? 'hero' : i === END ? 'about' : 'work';
  [...rail.children].forEach((b, k) => b.classList.toggle('on', k === i));
  if (!isWork) {
    document.documentElement.style.setProperty('--accent', '#c9a45c');
    stopLoop(); history.replaceState(null, '', location.pathname + location.search);
    return;
  }
  const p = panels[i - 1], w = p.w;
  body.dataset.side = p.side > 0 && !S.narrow ? 'right' : 'left';
  document.documentElement.style.setProperty('--accent', w.accent);
  $('#iNum').textContent = pad2(i); $('#iTotal').textContent = `/ ${pad2(N)}`;
  $('#iLabel').textContent = w.label || '';
  $('#iTitle').textContent = w.title; $('#iSub').textContent = w.sub || '';
  $('#iDesc').textContent = w.desc || '';
  $('#iMeta').textContent = [w.lang, ...(w.tools || [])].filter(Boolean).join(' · ');
  $('#iLen').textContent = w.length || '';
  $('#iLink').href = `https://youtu.be/${w.yt}`;
  history.replaceState(null, '', `#${w.id}`);
  startLoop(p);
}

addEventListener('wheel', e => {
  if (S.sheet) return;
  e.preventDefault();
  const unit = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? innerHeight : 1;
  S.target = clamp(S.target + e.deltaY * unit * 0.0014, Math.max(0, S.anchor - 1), Math.min(END, S.anchor + 1));
  S.lastInput = performance.now();
}, { passive: false });

addEventListener('keydown', e => {
  if (e.key === 'Escape') return closeSheet();
  if (S.sheet === 'theater') { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); return; }
  if (S.sheet) return;
  if (['ArrowDown', 'ArrowRight', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); go(S.anchor + 1); }
  else if (['ArrowUp', 'ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); go(S.anchor - 1); }
  else if (e.key === 'Home') go(0); else if (e.key === 'End') go(END);
  else if (e.key === 'Enter' && S.focus >= 1 && S.focus <= N) openTheater(S.focus - 1);
});

/* Pointer: a drag walks (touch), a still click opens the picture under it. */
const canvas = $('#gl'), ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
let down = null;
function pick(e) {
  if (!hasBuilt) return -1;
  ptr.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  ray.setFromCamera(ptr, camera);
  const hit = ray.intersectObjects(panels.filter(p => p.group.visible && p.U.uAlpha.value > .4).map(p => p.mesh))[0];
  return hit ? hit.object.userData.i : -1;
}
addEventListener('pointerdown', e => { if (S.sheet || e.target.closest('button, a')) return; down = { x: e.clientX, y: e.clientY, a: S.anchor, touch: e.pointerType !== 'mouse' }; });
addEventListener('pointermove', e => {
  S.mx = e.clientX / innerWidth * 2 - 1; S.my = e.clientY / innerHeight * 2 - 1;
  if (down?.touch && !S.sheet) {
    const dy = e.clientY - down.y;
    if (Math.abs(dy) > 8) { S.target = clamp(down.a - dy / innerHeight * 1.5, Math.max(0, down.a - 1), Math.min(END, down.a + 1)); S.lastInput = performance.now() + 1e6; }
  } else if (e.target === canvas && e.pointerType === 'mouse') {
    S.hover = pick(e); canvas.style.cursor = S.hover >= 0 ? 'pointer' : '';
  }
});
addEventListener('pointerup', e => {
  if (!down) return;
  const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y); const d = down; down = null;
  if (d.touch && moved > 8) { const dy = e.clientY - d.y; go(Math.abs(dy) > 40 ? d.a - Math.sign(dy) : d.a); return; }
  if (moved > 8 || e.target !== canvas || S.sheet) return;
  const i = pick(e);
  if (i < 0) return;
  if (i + 1 === S.focus) openTheater(i); else go(i + 1);
});
addEventListener('pointercancel', () => { if (down) { go(down.a); down = null; } });

document.addEventListener('click', e => {
  const g = e.target.closest('[data-go]'); if (!g) return;
  e.preventDefault(); closeSheet(); go(g.dataset.go === 'end' ? END : +g.dataset.go);
});

/* ------------------------------------------------------------------ sheets: index and theater */
function openSheet(name) {
  closeSheet(); S.sheet = name; stopLoop(); stopHover();
  const el = $('#' + name); el.classList.add('open'); el.setAttribute('aria-hidden', 'false');
}
function closeSheet() {
  if (!S.sheet) return;
  if (S.sheet === 'theater') return endTheater();
  if (!GL_OK) return;                          // without WebGL the index is the page
  const el = $('#' + S.sheet); el.classList.remove('open'); el.setAttribute('aria-hidden', 'true');
  S.sheet = null;
  if (S.focus >= 1 && S.focus <= N) startLoop(panels[S.focus - 1]);
}
$('#btnIndex').onclick = () => openSheet('index');
$('#indexClose').onclick = closeSheet;

let ytApi, player = null, thIndex = 0;
function loadYT() {
  return ytApi ||= new Promise(res => {
    const t = setTimeout(() => res(null), 4000);   // blocked or offline: fall back to a plain embed
    window.onYouTubeIframeAPIReady = () => { clearTimeout(t); res(window.YT); };
    const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = () => { clearTimeout(t); res(null); };
    document.head.append(s);
  });
}
function setAuto(on) {
  S.auto = on; const b = $('#thAuto');
  b.setAttribute('aria-pressed', on); b.textContent = `Auto play: ${on ? 'on' : 'off'}`;
}
async function openTheater(i, auto = S.auto) {
  // clicking the picture you're listening to carries on from where the hover had got to
  let from = 0;
  if (HV.i === i && HV.player?.getCurrentTime) from = Math.floor(HV.player.getCurrentTime() || 0);
  stopHover();
  thIndex = i; const w = WORKS[i];
  if (AMB && w.loop) { thVid.src = w.loop; thVid.play().catch(() => {}); }
  if (S.sheet !== 'theater') { closeSheet(); S.sheet = 'theater'; stopLoop(); const el = $('#theater'); el.classList.add('open'); el.setAttribute('aria-hidden', 'false'); }
  setAuto(auto);
  if (GL_OK) go(i + 1, true);
  document.documentElement.style.setProperty('--accent', w.accent);
  $('#thLabel').textContent = `${pad2(i + 1)} · ${w.label}`; $('#thTitle').textContent = w.title;
  $('#thLink').href = `https://youtu.be/${w.yt}`;
  const YT = await loadYT();
  if (S.sheet !== 'theater' || thIndex !== i) return;
  if (YT && player?.loadVideoById) { player.loadVideoById({ videoId: w.yt, startSeconds: from }); return; }
  const stage = $('#stage');
  if (!YT) {
    stage.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${w.yt}?autoplay=1&rel=0&playsinline=1&start=${from}" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen></iframe>`;
    return;
  }
  stage.innerHTML = '<div id="ytp"></div>';
  player = new YT.Player('ytp', {
    host: 'https://www.youtube-nocookie.com', videoId: w.yt, width: '100%', height: '100%',
    playerVars: { autoplay: 1, rel: 0, playsinline: 1, start: from },
    events: {
      onStateChange: e => { if (e.data === 0 && S.auto) { if (thIndex < N - 1) openTheater(thIndex + 1, true); else setAuto(false); } },
      onError: () => { if (S.auto && thIndex < N - 1) openTheater(thIndex + 1, true); },
    },
  });
}
function endTheater() {
  try { player?.destroy?.(); } catch (e) {}
  player = null; $('#stage').innerHTML = '';
  thVid.pause(); thVid.removeAttribute('src'); thVid.load();
  const el = $('#theater'); el.classList.remove('open'); el.setAttribute('aria-hidden', 'true');
  S.sheet = GL_OK ? null : 'index';
  if (S.focus >= 1 && S.focus <= N) { document.documentElement.style.setProperty('--accent', WORKS[S.focus - 1].accent); if (GL_OK) startLoop(panels[S.focus - 1]); }
}
const step = d => openTheater((thIndex + d + N) % N);
$('#thClose').onclick = closeSheet;
$('#thPrev').onclick = () => step(-1);
$('#thNext').onclick = () => step(1);
$('#thAuto').onclick = () => setAuto(!S.auto);
$('#btnPlay').onclick = () => { if (S.focus >= 1 && S.focus <= N) openTheater(S.focus - 1, false); };
$('#btnAuto').onclick = $('#btnAutoTop').onclick = () => openTheater(S.focus >= 1 && S.focus <= N ? S.focus - 1 : 0, true);

/* ------------------------------------------------------------------ frame */
const layers = { hero: $('#hero'), info: $('#info'), about: $('#about') };
function show(el, o, shift) {
  el.style.opacity = o.toFixed(3); el.classList.toggle('on', o > .6);
  el.style.setProperty('translate', `0 ${(shift * 28).toFixed(1)}px`);
}
let last = performance.now(), look = { x: 0, y: 0 };
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  if (document.hidden) return;

  // after the wheel goes quiet, settle on a station: the next one if you had started towards it
  if (S.lastInput && now - S.lastInput > 150) {
    const d = S.target - S.anchor;
    go(Math.abs(d) > .14 ? S.anchor + Math.sign(d) : S.anchor);
  }
  const prev = S.s;
  S.s += (S.target - S.s) * (1 - Math.exp(-dt * 4.2));
  if (Math.abs(S.target - S.s) < .0004) S.s = S.target;
  const vel = (S.s - prev) / Math.max(dt, .001);

  const near = Math.round(S.s), d0 = S.s - near;
  setFocus(near);
  const o = 1 - smooth(.06, .3, Math.abs(d0));
  show(layers.hero, near === 0 ? o : 0, -d0); show(layers.about, near === END ? o : 0, -d0);
  show(layers.info, near >= 1 && near <= N ? o : 0, -d0);

  path(S.s, C); tangent(S.s, T);
  look.x += (S.mx - look.x) * .05; look.y += (S.my - look.y) * .05;
  camera.position.set(C.x, EYE + Math.sin(now * .0006) * .04, C.z);
  camera.lookAt(_a.copy(camera.position).add(T));
  camera.rotateY(-look.x * .035); camera.rotateX(-look.y * .022);
  const fov = FOV + Math.min(Math.abs(vel) * 5, 9);
  if (Math.abs(fov - camera.fov) > .01) { camera.fov += (fov - camera.fov) * .15; camera.updateProjectionMatrix(); }

  for (const p of panels) {
    const d = S.s - p.k;                       // > 0: the camera has walked past this station
    const f = smooth(0, 1, 1 - Math.abs(d) / .6);
    // ahead, the empty frame shows from three stations away; the picture fills in over the last one
    const gone = d > 0 ? 1 - smooth(.05, .26, d) : 1;
    const a = gone * (p.k === 1 ? smooth(-2, -1.2, d) : smooth(-1, -.5, d)), af = gone * smooth(-3.6, -2.4, d);
    p.group.visible = af > .003;
    if (!p.group.visible) continue;
    // the picture you leave slides aside and thins out, so you walk through where it hung
    p.group.position.copy(p.base).addScaledVector(p.R, (p.side || 1) * smooth(0, .3, d) * 3.5);
    p.hover += ((S.hover === p.i ? 1 : 0) - p.hover) * .12;
    p.U.uAlpha.value = a; p.U.uBright.value = .26 + .74 * f + .06 * p.hover; p.U.uHover.value = p.hover;
    p.frame.material.opacity = af * (.3 + .55 * f);
    p.glow.material.opacity = a * (.05 + .3 * f);
    p.pool.material.opacity = a * (.1 + .42 * f);
  }
  updateAmbient(now, updateHover(now));
  if (decor) decor.userData.dust.position.y = Math.sin(now * .00025) * .35;
  renderer.render(scene, camera);
}

/* ------------------------------------------------------------------ boot */
const fromHash = () => { const i = WORKS.findIndex(w => w.id === decodeURIComponent(location.hash.slice(1))); return i >= 0 ? i + 1 : 0; };
if (GL_OK) {
  build(f => { $('#loaderBar').style.transform = `scaleX(${f})`; }).then(() => {
    go(fromHash(), true);
    addEventListener('resize', layout);
    addEventListener('hashchange', () => { const k = fromHash(); if (k && k !== S.focus) go(k); });
    requestAnimationFrame(frame);
    // the click on Enter is what lets the browser play sound later, so it stays even once everything has loaded
    $('#loader').classList.add('ready');
    $('#enter').focus();
  });
} else {
  S.sheet = 'index'; $('#loader').classList.add('ready');
}
