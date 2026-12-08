// TAUVERSE Shorts — Episode: Europa (Bulan Jupiter), gaya RicksClips 3D
// 1080x1920, 30fps, 55s (narasi ~50s / 106 kata), 17 shot, maks 4s/shot.
// Satu rig stickman yang sama di semua shot (variasi hanya pose & ekspresi).
// Kompatibel penuh dengan engine/render.cjs:
//   PAGE=europa.html node render.cjs out/europa.mp4 1080 1920 30
import * as THREE from 'three';
import { makeStickRig } from './stickrig.js';
import { makePost } from './post.js';
import { buildEuropaWorld } from './europa-world.js';

const Q = new URLSearchParams(location.search);
const WW = +(Q.get('w') || 1080);
const HH = +(Q.get('h') || 1920);

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const eio = (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const backOut = (x) => { x = clamp(x); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const lerp = (a, b, k) => a + (b - a) * k;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// Optional font loading (graceful fallback if fetch-assets.sh fonts are not present)
for (const [fam, url] of [['Anton', './film/Anton.ttf'], ['InterB', './film/Inter-Black.otf']]) {
  try {
    const f = new FontFace(fam, `url(${url})`);
    await f.load();
    document.fonts.add(f);
  } catch {
    // Fallback to system bold fonts defined in canvas draw helpers
  }
}

// ---------- timing data (engine/film/europa_lines.json + europa_words.json) ----------
const getJ = async (u) => { try { const r = await fetch(u); return r.ok ? await r.json() : null; } catch { return null; } };
const LINES_DATA = await getJ('./film/europa_lines.json');
const WORDS = (await getJ('./film/europa_words.json')) || [];
const LINES = LINES_DATA?.lines || [];
const DUR = LINES_DATA?.duration || 55;

// ---------- renderer, scene, camera, lighting ----------
const canvas = document.createElement('canvas');
canvas.width = WW;
canvas.height = HH;
document.body.appendChild(canvas);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setSize(WW, HH, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(42, WW / HH, 0.05, 400);

const hemi = new THREE.HemisphereLight('#b8dcff', '#10182b', 0.42);
scene.add(hemi);

const keyLight = new THREE.DirectionalLight('#b8dcff', 2.85);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
keyLight.shadow.bias = -0.0005;
keyLight.shadow.normalBias = 0.02;
scene.add(keyLight, keyLight.target);
const KEY_DIR = V(0.55, 0.52, 0.65).normalize();

// ---------- rig, 3D world, post-processing (ACES, bloom halus, DOF tipis, n8ao) ----------
const SR = await makeStickRig(scene, './assets/rigs/Xbot.glb');
SR.setInkRes(WW, HH);

const W = buildEuropaWorld(scene);
const post = makePost({ renderer, scene, camera, W: WW, H: HH });
const U = post.grade.uniforms;
post.bloomPass.threshold = 0.92;
post.bloomPass.strength = 0.25;
post.bloomPass.radius = 0.45;
try {
  await post.addAO({ aoRadius: 0.75, distanceFalloff: 0.8, intensity: 2.0, color: new THREE.Color('#222633'), halfRes: false });
} catch {
  // Continue cleanly if n8ao cannot initialize in software WebGL
}

// Strict lighting presets — NEVER mix warm key and cool key in the same shot
const LIGHTING = {
  interior: {
    bg: '#232830',
    keyCol: '#ffd29a',   // warm key from upper-left
    keyInt: 2.65,
    keyDir: V(-0.65, 0.72, 0.45).normalize(),
    hemiSky: '#ffe6c4',
    hemiGnd: '#6e5642',
    hemiInt: 0.38,
    rimCol: '#ffd29a',
    exp: 0.48,
    warm: 0.08,
    teal: 0.0,
    sat: 1.18,
    con: 1.20,
    vig: 0.56,
  },
  space: {
    bg: '#040814',
    keyCol: '#b8dcff',   // cool key for space & icy exterior
    keyInt: 2.85,
    keyDir: V(0.55, 0.52, 0.65).normalize(),
    hemiSky: '#78a8e8',
    hemiGnd: '#0e172a',
    hemiInt: 0.42,
    rimCol: '#8ad2ff',
    exp: 0.56,
    warm: 0.0,
    teal: 0.16,
    sat: 1.16,
    con: 1.22,
    vig: 0.52,
  },
};

function setLighting(mode) {
  const L = LIGHTING[mode] || LIGHTING.space;
  scene.background = new THREE.Color(L.bg);
  keyLight.color.set(L.keyCol);
  keyLight.intensity = L.keyInt;
  KEY_DIR.copy(L.keyDir);
  hemi.color.set(L.hemiSky);
  hemi.groundColor.set(L.hemiGnd);
  hemi.intensity = L.hemiInt;
  SR.RIM.col.value.set(L.rimCol);
  SR.RIM.kcol.value.set('#000000'); // disable secondary kicker so warm & cool never mix
  renderer.toneMappingExposure = L.exp;
  U.uWarm.value = L.warm;
  U.uTeal.value = L.teal;
  U.uSat.value = L.sat;
  U.uCon.value = L.con;
  U.uVig.value = L.vig;
}

// ---------- faces (RicksClips deadpan decals) ----------
const IK = '#17141a', WH = '#fbf7ef';
const EX = 82;
const lidEyes = (g) => {
  for (const sd of [-1, 1]) {
    g.save();
    g.beginPath(); g.rect(sd * EX - 60, -78, 120, 120); g.clip();
    g.fillStyle = IK; g.beginPath(); g.ellipse(sd * EX + 3, -70, 27, 32, 0, 0, 7); g.fill();
    g.restore();
    g.strokeStyle = IK; g.lineWidth = 14;
    g.beginPath(); g.moveTo(sd * EX - 36, -78); g.quadraticCurveTo(sd * EX, -84, sd * EX + 38, -76); g.stroke();
  }
};
const ringEyes = (g, pr = 20) => {
  for (const sd of [-1, 1]) {
    g.fillStyle = WH; g.strokeStyle = IK; g.lineWidth = 20;
    g.beginPath(); g.ellipse(sd * EX, -6, 68, 82, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = IK; g.beginPath(); g.arc(sd * EX, 0, pr, 0, 7); g.fill();
  }
};
const brows = (g, tilt = 0, y = -112, lw = 34) => {
  g.strokeStyle = IK; g.lineWidth = lw; g.lineCap = 'round';
  for (const sd of [-1, 1]) {
    g.beginPath();
    g.moveTo(sd * 125, y + tilt * 34);
    g.quadraticCurveTo(sd * 200, y - 16 - tilt * 2, sd * 275, y - tilt * 34);
    g.stroke();
  }
};
const mFrownS = (g) => { g.strokeStyle = IK; g.lineWidth = 15; g.beginPath(); g.moveTo(-22, 100); g.quadraticCurveTo(2, 84, 26, 102); g.stroke(); };
const mFlat = (g, w = 48, y = 210) => { g.strokeStyle = IK; g.lineWidth = 24; g.beginPath(); g.moveTo(-w, y); g.quadraticCurveTo(0, y - 8, w, y); g.stroke(); };
const mO = (g, r = 28, y = 230) => { g.strokeStyle = IK; g.lineWidth = 24; g.beginPath(); g.ellipse(0, y, r, r * 1.2, 0, 0, 7); g.stroke(); };

const FACES = {
  calm: (g) => { lidEyes(g); mFrownS(g); },
  serious: (g) => { lidEyes(g); brows(g, 0.45, -88); mFlat(g, 50); },
  wide: (g) => { ringEyes(g, 20); brows(g, -0.5, -150, 32); mO(g, 26, 235); },
  squint: (g) => {
    g.strokeStyle = IK; g.lineWidth = 28;
    for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sd * EX - 52, 6); g.lineTo(sd * EX + 52, 0); g.stroke(); }
    brows(g, 0.42, -70); mFlat(g, 42, 215);
  },
  listen: (g) => { lidEyes(g); brows(g, 0.35, -86); mFlat(g, 34, 205); },
};
const bigFace = (f) => (g) => { g.translate(0, -24); g.scale(1.42, 1.22); f(g); };
const FT = {};
for (const k in FACES) FT[k] = SR.faceTex(bigFace(FACES[k]), false, true);
function setFace(c, mood) { c.faceMesh.material.map = FT[mood] || FT.calm; }

// ---------- single stickman rig used across all 17 shots ----------
const host = SR.build({
  headCol: '#ffffff',
  headR: 0.3,
  bodyW: 0.82,
  headInk: 0.004,
  headInkClean: true,
  inkPx: 4.5,
  headLift: 0.78,
  headFwd: 0.55,
  flatHead: true,
  bodyInk: 0.02,
  headShape: 'rround',
  roundBottom: true,
  limbK: 0.6,
  head: 'ball',
  face: () => {},
  rick: true,
  shoe: '#111',
  sole: '#111',
  armCol: '#3a2418',
  legCol: '#2b2230',
  shoeCol: '#3a2b26',
  flatCloth: true,
  noodle: true,
  mitten: true,
  jacket: '#2e5894',
  jacket2: '#1f3e6b',
  details: ['hoodie'],
});
host.root.scale.setScalar(0.8);
host.root.rotation.order = 'YXZ';
setFace(host, 'calm');

// ---------- pose helpers (variations on the same rig) ----------
const UP = V(0, 1, 0);
const Lw = (c, x, y, z) => { c.root.updateMatrixWorld(true); return c.root.localToWorld(V(x, y, z)); };
const dirW = (c, x, y, z) => V(x, y, z).applyQuaternion(c.root.quaternion).normalize();
const LEFT = (c) => dirW(c, 1, 0, 0);
const arm = (c, s, target, hint) => SR.limb(c, s + 'Arm', s + 'ForeArm', s + 'Hand', target, hint || dirW(c, (s === 'Left' ? 1 : -1) * 0.7, -0.6, -0.3));
const headC = (c) => c.head.getWorldPosition(new THREE.Vector3());

function placeHost(x, y, z, ry = 0) {
  host.root.visible = true;
  host.root.position.set(x, y, z);
  host.root.rotation.set(0, ry, 0);
  host.root.updateMatrixWorld(true);
}

function idlePose(t) {
  SR.clipAt(host, 'idle', t * 0.85);
  const f = dirW(host, 0, 0, 1);
  SR.rotWorld(host.bone('LeftArm'), f, 0.5);
  SR.rotWorld(host.bone('RightArm'), f, -0.5);
  SR.rotWorld(host.bone('LeftForeArm'), f, -0.3);
  SR.rotWorld(host.bone('RightForeArm'), f, 0.3);
}

function headTurn(yaw = 0, pitch = 0, roll = 0) {
  const hb = host.bone('Head');
  if (yaw) SR.rotWorld(hb, UP, yaw);
  if (pitch) SR.rotWorld(hb, LEFT(host), pitch);
  if (roll) SR.rotWorld(hb, dirW(host, 0, 0, 1), roll);
}

function pointAt(P, side = 'Right') {
  const sh = SR.wp(host.bone(side + 'Arm'));
  const target = sh.clone().add(P.clone().sub(sh).normalize().multiplyScalar(0.64));
  arm(host, side, target, dirW(host, side === 'Left' ? 1 : -1, -0.3, 0));
}

function shrugPose(t) {
  const lift = 0.04 * Math.sin(t * 4);
  arm(host, 'Left', Lw(host, 0.58, 1.38 + lift, 0.25), dirW(host, 1, -0.8, -0.2));
  arm(host, 'Right', Lw(host, -0.58, 1.38 + lift, 0.25), dirW(host, -1, -0.8, -0.2));
  headTurn(0, -0.05, 0.12);
}

function dodgePose(t) {
  const lean = 0.38 + 0.06 * Math.sin(t * 14);
  SR.rotWorld(host.bone('Spine1'), dirW(host, 0, 0, 1), -lean);
  arm(host, 'Left', Lw(host, 0.18, 1.82, 0.28), dirW(host, 1, 0.4, 0.2));
  arm(host, 'Right', Lw(host, -0.12, 1.78, 0.32), dirW(host, -1, 0.4, 0.2));
  headTurn(-0.25, 0.1);
}

function squintPose(t) {
  SR.rotWorld(host.bone('Spine1'), LEFT(host), 0.18);
  const hc = headC(host);
  arm(host, 'Right', hc.clone().add(dirW(host, -0.06, 0.14, 0.24)), dirW(host, -1, 0.35, 0));
  headTurn(0.06 * Math.sin(t * 2.5), -0.06);
}

function armsXPose(t) {
  const shake = Math.sin(t * 11) * 0.32;
  headTurn(shake, 0);
  // Forearms crossed in front of chest forming an X
  arm(host, 'Left', Lw(host, -0.28, 1.48, 0.44), dirW(host, 1, -0.4, 0.2));
  arm(host, 'Right', Lw(host, 0.28, 1.48, 0.48), dirW(host, -1, -0.4, 0.2));
}

function handToEarPose(t) {
  const hc = headC(host);
  SR.rotWorld(host.bone('Spine1'), LEFT(host), 0.14);
  arm(host, 'Right', hc.clone().add(V(-0.26, -0.02, 0.08)), dirW(host, -1, -0.2, 0));
  headTurn(0.18, 0.16 + 0.04 * Math.sin(t * 3));
}

function handsOnHipsPose() {
  arm(host, 'Left', Lw(host, 0.28, 1.02, 0.06), dirW(host, 1, 0.15, -0.35));
  arm(host, 'Right', Lw(host, -0.28, 1.02, 0.06), dirW(host, -1, 0.15, -0.35));
}

function openChoicePose(t) {
  const sway = Math.sin(t * 4.5) * 0.05;
  arm(host, 'Left', Lw(host, 0.56, 1.32 + sway, 0.32), dirW(host, 1, -0.6, -0.15));
  arm(host, 'Right', Lw(host, -0.56, 1.32 - sway, 0.32), dirW(host, -1, -0.6, -0.15));
  headTurn(Math.sin(t * 3.2) * 0.18, 0);
}

// ---------- camera & DOF helpers ----------
let focus = V(0, 1, 0);
let shadowR = 8;
let dofOn = null;
const dof = (dist, a = 0.008) => { dofOn = [dist, a]; };

function look(p, tg, fov = 42, roll = 0) {
  camera.position.copy(p);
  camera.up.set(0, 1, 0);
  camera.lookAt(tg);
  if (roll) camera.rotateZ(roll);
  camera.fov = fov;
  camera.aspect = WW / HH;
  camera.updateProjectionMatrix();
  focus.copy(tg);
}

// ---------- 17 shots (exact timing, actions & captions from shot plan) ----------
const SHOTS = [];
const shot = (t0, t1, lighting, caption, fn, extra = {}) => SHOTS.push({ t0, t1, lighting, caption, fn, ...extra });

// Shot 1 (0–2 dtk): Close-up stickman deadpan, Jupiter besar di belakang
shot(0.0, 2.0, 'space', 'Ada bulan Jupiter yang mungkin punya lautan', (t, u) => {
  W.spaceGroup.visible = true;
  W.jupiter.visible = true;
  W.jupiter.position.set(0.35, 1.35, -7.8);
  W.jupiter.rotation.y = t * 0.08;
  placeHost(0, 0, 0, 0);
  idlePose(t);
  setFace(host, 'calm');
  const hc = headC(host);
  const d = lerp(1.55, 1.32, eio(u));
  look(V(lerp(0.08, 0.0, u), hc.y - 0.04, d), hc.clone().add(V(0, -0.04, 0)), 34);
  dof(d, 0.009);
});

// Shot 2 (2–3.5 dtk): Empat bulan mengorbit Jupiter, Europa di-highlight
shot(2.0, 3.5, 'space', '— dan belum ada yang melihatnya.', (t, u) => {
  W.spaceGroup.visible = true;
  W.jupiter.visible = true;
  W.jupiter.position.set(0, 0, 0);
  W.jupiter.rotation.y = t * 0.12;
  W.orbitSystem.visible = true;
  W.updateOrbit(t);
  const eu = W.orbitMoons.europa.mesh.position;
  W.europaHighlight.lookAt(camera.position);
  look(V(lerp(2.5, 4.2, eio(u)), lerp(9.5, 7.6, eio(u)), lerp(16.5, 13.8, eio(u))), eu.clone().multiplyScalar(0.35), 42);
  dof(14, 0.004);
});

// Shot 3 (3.5–6 dtk): Stickman di mission control, menunjuk papan 4 lingkaran
shot(3.5, 6.0, 'interior', 'Io · Europa · Ganymede · Callisto', (t, u) => {
  W.missionControl.visible = true;
  W.fourMoonsBoard.visible = true;
  placeHost(-1.05, 0, -2.05, 0.45);
  idlePose(t);
  setFace(host, 'serious');
  const boardTargets = [V(-0.65, 2.0, -3.05), V(0.02, 2.0, -3.05), V(0.7, 2.0, -3.05), V(1.38, 2.0, -3.05)];
  const idx = Math.min(3, Math.floor(u * 4));
  pointAt(boardTargets[idx], 'Left');
  headTurn(-0.22, 0.05);
  look(V(lerp(-0.25, 0.15, eio(u)), 1.65, lerp(1.55, 1.2, eio(u))), V(0.1, 1.68, -2.85), 44);
  dof(3.4, 0.006);
});

// Shot 4 (6–9 dtk): Diagram Europa: bola es, garis putus-putus laut di bawah, tanda tanya
shot(6.0, 9.0, 'space', 'Data Galileo: mungkin ada samudra asin', (t, u) => {
  W.spaceGroup.visible = true;
  W.europaCutaway.visible = true;
  W.europaCutaway.position.set(0, 0.15, 0);
  W.europaCutaway.rotation.y = lerp(-0.35, 0.25, eio(u));
  W.cutawayQ.position.y = 0.42 + 0.08 * Math.sin(t * 5);
  look(V(0, 0.45, lerp(5.1, 4.35, eio(u))), V(0, 0.12, 0), 38);
  dof(4.6, 0.006);
});

// Shot 5 (9–12 dtk): Stickman mengangkat bahu deadpan
shot(9.0, 12.0, 'interior', 'Mungkin.', (t, u) => {
  W.missionControl.visible = true;
  placeHost(0, 0, -0.5, 0);
  idlePose(t);
  shrugPose(t);
  setFace(host, 'calm');
  const hc = headC(host);
  const d = lerp(2.25, 1.85, eio(u));
  look(V(0, hc.y - 0.12, -0.5 + d), hc.clone().add(V(0, -0.16, 0)), 36);
  dof(d, 0.01);
});

// Shot 6 (12–15 dtk): Io, gunung vulkanik menyembur, stickman menghindar
shot(12.0, 15.0, 'space', 'Io: paling vulkanik di Tata Surya', (t, u) => {
  W.spaceGroup.visible = true;
  W.ioGroup.visible = true;
  W.updateVolcano(t);
  placeHost(0.62, 0.0, 0.35, -0.45);
  idlePose(t);
  dodgePose(t);
  setFace(host, 'wide');
  const shake = Math.sin(t * 42) * 0.025;
  look(V(lerp(0.2, 0.55, u) + shake, 1.25 + shake * 0.5, lerp(3.4, 2.95, eio(u))), V(0.05, 1.0, -0.15), 42);
  dof(3.1, 0.007);
});

// Shot 7 (15–18 dtk): Ganymede besar, garis medan magnet
shot(15.0, 18.0, 'space', 'Ganymede: terbesar, punya medan magnet', (t, u) => {
  W.spaceGroup.visible = true;
  W.ganymedeGroup.visible = true;
  W.ganymedeGroup.position.set(0, 0.15, 0);
  W.ganymedeGroup.rotation.y = t * 0.25;
  W.magLinesGroup.rotation.y = -t * 0.18;
  look(V(lerp(-0.9, 0.9, eio(u)), 0.75, lerp(6.6, 5.7, eio(u))), V(0, 0.15, 0), 42);
  dof(6.0, 0.005);
});

// Shot 8 (18–21 dtk): Callisto gelap, stickman menyipitkan mata
shot(18.0, 21.0, 'space', 'Callisto: mungkin juga punya samudra — dugaan', (t, u) => {
  W.spaceGroup.visible = true;
  W.callistoGroup.visible = true;
  W.callistoGroup.position.set(-0.75, 1.35, -4.6);
  W.callistoGroup.rotation.y = t * 0.06;
  // Dim cool key slightly for dark Callisto atmosphere (still cool key only)
  keyLight.intensity = 1.75;
  placeHost(0.35, 0, 0.2, -0.2);
  idlePose(t);
  squintPose(t);
  setFace(host, 'squint');
  const hc = headC(host);
  look(V(0.45, hc.y - 0.05, lerp(2.15, 1.82, eio(u))), hc.clone().add(V(-0.18, -0.02, -0.4)), 36);
  dof(1.9, 0.01);
});

// Shot 9 (21–25 dtk): Zoom ke Europa, stickman menunjuk
shot(21.0, 25.0, 'space', 'Tapi Europa yang bikin NASA penasaran', (t, u) => {
  W.spaceGroup.visible = true;
  W.europaHero.visible = true;
  W.europaHero.position.set(0.45, 1.4, -3.4);
  W.europaHero.rotation.y = t * 0.14;
  placeHost(-0.62, 0, 0.15, 0.55);
  idlePose(t);
  pointAt(W.europaHero.position, 'Right');
  setFace(host, 'serious');
  headTurn(-0.2, 0.05);
  look(V(lerp(-0.4, 0.05, eio(u)), 1.28, lerp(3.35, 2.15, eio(u))), V(0.1, 1.3, -2.4), 40);
  dof(3.2, 0.007);
});

// Shot 10 (25–29 dtk): Wahana sederhana (kotak + panel surya) melintas
shot(25.0, 29.0, 'space', 'Europa Clipper: menilai kelayakhunian', (t, u) => {
  W.spaceGroup.visible = true;
  W.europaHero.visible = true;
  W.europaHero.position.set(0, -1.65, -3.6);
  W.europaHero.scale.setScalar(1.85);
  W.europaHero.rotation.y = t * 0.08;
  W.clipper.visible = true;
  W.clipper.position.set(lerp(-3.4, 3.4, eio(u)), lerp(1.15, 0.55, u), lerp(-1.8, -0.35, u));
  W.clipper.rotation.set(0.22, lerp(0.55, -0.35, u), -0.14);
  look(V(0.15, 0.85, 3.6), W.clipper.position.clone().lerp(V(0, 0.4, -1.6), 0.45), 40);
  dof(4.2, 0.006);
});

// Shot 11 (29–33 dtk): Stickman menggeleng, tangan membentuk X
shot(29.0, 33.0, 'interior', 'Bukan mencari kehidupan', (t, u) => {
  W.missionControl.visible = true;
  placeHost(0, 0, -0.45, 0);
  idlePose(t);
  armsXPose(t);
  setFace(host, 'serious');
  const hc = headC(host);
  const d = lerp(2.1, 1.78, eio(u));
  look(V(0, hc.y - 0.14, -0.45 + d), hc.clone().add(V(0, -0.18, 0)), 36);
  dof(d, 0.01);
});

// Shot 12 (33–37 dtk): Stickman di atas danau beku, tangan di telinga
shot(33.0, 37.0, 'space', 'Seperti danau beku — dengar air, belum menyelam', (t, u) => {
  W.spaceGroup.visible = true;
  W.frozenLake.visible = true;
  W.updateRipples(t);
  placeHost(0, 0, 0, 0.15);
  idlePose(t);
  handToEarPose(t);
  setFace(host, 'listen');
  look(V(lerp(1.4, 0.95, eio(u)), lerp(1.25, 1.05, eio(u)), lerp(2.75, 2.2, eio(u))), V(0, 0.72, 0), 40);
  dof(2.6, 0.008);
});

// Shot 13 (37–40 dtk): Stickman menunjuk ke bawah es, tanda tanya
shot(37.0, 40.0, 'space', 'Belum ada yang menyelam', (t, u) => {
  W.spaceGroup.visible = true;
  W.frozenLake.visible = true;
  W.underIceQ.visible = true;
  W.underIceQ.position.y = -0.32 + 0.06 * Math.sin(t * 6);
  W.updateRipples(t);
  placeHost(-0.45, 0, -0.1, 0.35);
  idlePose(t);
  pointAt(V(0.35, -0.35, 0.55), 'Right');
  headTurn(0.15, 0.35);
  setFace(host, 'serious');
  look(V(lerp(0.85, 0.45, eio(u)), lerp(1.9, 1.55, eio(u)), lerp(2.85, 2.35, eio(u))), V(0.05, 0.25, 0.25), 42);
  dof(2.8, 0.007);
});

// Shot 14 (40–44 dtk): Headline palsu "KEHIDUPAN DITEMUKAN DI EUROPA!" dicoret spidol
shot(40.0, 44.0, 'interior', 'Belum.', (t, u) => {
  W.missionControl.visible = true;
  placeHost(0, 0, -0.8, 0);
  idlePose(t);
  setFace(host, 'calm');
  look(V(0, 1.45, lerp(2.35, 2.05, eio(u))), V(0, 1.35, -1.2), 40);
  dof(1.4, 0.014); // soft background behind the 2D fake-news headline card
}, { fakeHeadline: true });

// Shot 15 (44–48 dtk): Stickman deadpan, tangan di pinggang
shot(44.0, 48.0, 'interior', 'Baru dugaan samudra', (t, u) => {
  W.missionControl.visible = true;
  placeHost(0, 0, -0.45, 0);
  idlePose(t);
  handsOnHipsPose();
  setFace(host, 'calm');
  const hc = headC(host);
  const d = lerp(2.35, 1.95, eio(u));
  look(V(0, hc.y - 0.16, -0.45 + d), hc.clone().add(V(0, -0.2, 0)), 36);
  dof(d, 0.009);
});

// Shot 16 (48–52 dtk): Layar komentar request
shot(48.0, 52.0, 'interior', 'Request: @PAK_KORO_sensei12', (t, u) => {
  W.missionControl.visible = true;
  W.commentMonitor.visible = true;
  placeHost(-1.05, 0, -1.85, 0.35);
  idlePose(t);
  pointAt(V(0.0, 2.0, -3.02), 'Left');
  setFace(host, 'calm');
  look(V(lerp(-0.15, 0.05, eio(u)), 1.88, lerp(0.95, 0.45, eio(u))), V(-0.08, 1.92, -3.02), 42);
  dof(3.3, 0.005);
});

// Shot 17 (52–55 dtk): Split screen Europa vs Ganymede, stickman di tengah
shot(52.0, 55.0, 'space', 'Tim Europa atau Tim Ganymede?', (t, u) => {
  W.spaceGroup.visible = true;
  W.europaHero.visible = true;
  W.europaHero.scale.setScalar(0.92);
  W.europaHero.position.set(-1.35, 1.45, -3.2);
  W.europaHero.rotation.y = t * 0.2;

  W.ganymedeGroup.visible = true;
  W.ganymedeGroup.scale.setScalar(0.68);
  W.ganymedeGroup.position.set(1.42, 1.45, -3.35);
  W.ganymedeGroup.rotation.y = -t * 0.2;

  placeHost(0, 0, 0.25, 0);
  idlePose(t);
  openChoicePose(t);
  setFace(host, 'calm');
  look(V(0, 1.25, lerp(3.45, 3.05, eio(u))), V(0, 1.2, -0.8), 42);
  dof(3.1, 0.006);
}, { splitScreen: true });

// ---------- 2D overlay canvas (captions, fake headline + marker strike, split labels) ----------
const out2 = document.createElement('canvas');
out2.width = WW;
out2.height = HH;
const og = out2.getContext('2d');

function wrapLines(ctx, text, maxW) {
  const words = text.split(' ');
  const lines = [];
  let cur = '';
  for (const w of words) {
    const test = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(test).width > maxW && cur) {
      lines.push(cur);
      cur = w;
    } else {
      cur = test;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

function drawCaption(text, t, t0) {
  if (!text) return;
  const S = WW / 1080;
  const pop = backOut((t - t0) / 0.16);
  og.save();
  og.translate(WW / 2, HH * 0.78);
  og.scale(S * (0.9 + 0.1 * pop), S * (0.9 + 0.1 * pop));
  og.font = '900 58px InterB, "Arial Black", sans-serif';
  og.textAlign = 'center';
  og.textBaseline = 'middle';
  og.lineJoin = 'round';
  const lines = wrapLines(og, text, 920);
  const lh = 72;
  const y0 = -((lines.length - 1) * lh) / 2;
  lines.forEach((ln, idx) => {
    const y = y0 + idx * lh;
    og.lineWidth = 16;
    og.strokeStyle = '#0e1016';
    og.strokeText(ln, 0, y);
    og.fillStyle = '#ffffff';
    og.fillText(ln, 0, y);
  });
  og.restore();
}

function drawFakeHeadline(t, t0) {
  const S = WW / 1080;
  const u = clamp((t - t0) / 4.0);
  const strike1 = eio(clamp((u - 0.28) / 0.24));
  const strike2 = eio(clamp((u - 0.50) / 0.22));
  og.save();
  og.translate(WW / 2, HH * 0.42);
  og.scale(S, S);
  og.rotate(-0.025);

  // Newspaper / breaking-news card
  og.fillStyle = '#f6f1e6';
  og.strokeStyle = '#221c18';
  og.lineWidth = 10;
  og.fillRect(-450, -250, 900, 480);
  og.strokeRect(-450, -250, 900, 480);

  // Red breaking bar
  og.fillStyle = '#c81d25';
  og.fillRect(-450, -250, 900, 86);
  og.fillStyle = '#ffffff';
  og.font = 'bold 42px Georgia, "Times New Roman", serif';
  og.textAlign = 'center';
  og.textBaseline = 'middle';
  og.fillText('BREAKING NEWS', 0, -206);

  // Different typography: big, red, serif news font
  og.fillStyle = '#d11924';
  og.font = '900 84px Georgia, "Times New Roman", serif';
  og.fillText('KEHIDUPAN', 0, -70);
  og.fillText('DITEMUKAN', 0, 26);
  og.fillText('DI EUROPA!', 0, 122);

  // Animated bold marker strike-through
  og.lineCap = 'round';
  if (strike1 > 0) {
    og.strokeStyle = '#181414';
    og.lineWidth = 34;
    og.beginPath();
    og.moveTo(-410, -135);
    og.lineTo(lerp(-410, 410, strike1), lerp(-135, 175, strike1));
    og.stroke();
  }
  if (strike2 > 0) {
    og.strokeStyle = '#b8141d';
    og.lineWidth = 34;
    og.beginPath();
    og.moveTo(410, -135);
    og.lineTo(lerp(410, -410, strike2), lerp(-135, 175, strike2));
    og.stroke();
  }
  og.restore();
}

function drawSplitOverlay() {
  const S = WW / 1080;
  og.save();
  // Vertical subtle divider at top half behind stickman
  og.strokeStyle = 'rgba(255,255,255,0.45)';
  og.lineWidth = 4 * S;
  og.beginPath();
  og.moveTo(WW / 2, 120 * S);
  og.lineTo(WW / 2, 760 * S);
  og.stroke();

  og.font = '900 54px Anton, InterB, sans-serif';
  og.textAlign = 'center';
  og.lineJoin = 'round';
  og.lineWidth = 12 * S;
  og.strokeStyle = '#0c1018';

  og.strokeText('EUROPA', WW * 0.25, 210 * S);
  og.fillStyle = '#9ad8ff';
  og.fillText('EUROPA', WW * 0.25, 210 * S);

  og.strokeText('GANYMEDE', WW * 0.75, 210 * S);
  og.fillStyle = '#5ce1ff';
  og.fillText('GANYMEDE', WW * 0.75, 210 * S);
  og.restore();
}

// ---------- frame renderer (seek-safe for engine/render.cjs) ----------
function resetShotState() {
  W.hideAll();
  W.europaHero.scale.setScalar(1.0);
  W.ganymedeGroup.scale.setScalar(1.0);
  host.root.visible = false;
  host.root.rotation.set(0, 0, 0);
  dofOn = null;
  shadowR = 8;
}

function render(t) {
  const tc = clamp(t, 0, DUR - 0.001);
  let S = SHOTS[0];
  for (let i = 0; i < SHOTS.length; i++) {
    if (tc >= SHOTS[i].t0 && tc < SHOTS[i].t1) { S = SHOTS[i]; break; }
    if (tc >= SHOTS[i].t0) S = SHOTS[i];
  }
  const u = clamp((tc - S.t0) / Math.max(0.001, S.t1 - S.t0));

  resetShotState();
  setLighting(S.lighting);
  S.fn(tc, u);
  SR.updateLimbs(host);

  keyLight.target.position.copy(focus);
  keyLight.position.copy(focus).addScaledVector(KEY_DIR, 40);
  const sc = keyLight.shadow.camera;
  sc.left = sc.bottom = -shadowR;
  sc.right = sc.top = shadowR;
  sc.near = 1;
  sc.far = 100;
  sc.updateProjectionMatrix();

  post.bokeh.enabled = !!dofOn;
  if (dofOn) {
    post.bokeh.uniforms.focus.value = dofOn[0];
    post.bokeh.uniforms.aperture.value = dofOn[1];
  }
  U.uTime.value = tc;
  post.render();

  og.clearRect(0, 0, WW, HH);
  og.drawImage(canvas, 0, 0);
  if (S.splitScreen) drawSplitOverlay();
  if (S.fakeHeadline) drawFakeHeadline(tc, S.t0);
  drawCaption(S.caption, tc, S.t0);

  return out2.toDataURL('image/jpeg', 0.92);
}

window.DUR = DUR;
window.SHOTS = SHOTS;
window.LINES = LINES;
window.WORDS = WORDS;
window.frame = render;
window.ready = true;
