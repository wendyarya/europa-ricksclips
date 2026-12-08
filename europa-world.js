// europa-world.js — 3D sets & props for TAUVERSE Shorts: Europa (Jupiter's moon)
// Follows the engine/world.js builder pattern: procedural PBR + canvas textures, seek-safe animations,
// consistent moon palettes (Europa = blue-white, Io = yellow-orange, Ganymede = grey-slate + cyan field, Callisto = dark cratered).
import * as THREE from 'three';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

export const PALETTE = {
  jupiter: { band1: '#e6d3ba', band2: '#c98e63', band3: '#a86544', spot: '#c44d34' },
  europa: { ice: '#e8f4ff', mid: '#8ec3eb', crack: '#467cb0', ocean: '#175a99', glow: '#9ad8ff' },
  io: { base: '#f2c94c', orange: '#e67e22', sulfur: '#d9a426', lava: '#ff521b' },
  ganymede: { base: '#9aa4b2', dark: '#68717e', field: '#5ce1ff' },
  callisto: { base: '#494542', dark: '#2b2826', crater: '#66605a' },
  interior: { wall: '#3e4a56', wallWarm: '#564c43', floor: '#7c6248', console: '#2c333d' },
};

function makeCanvasTex(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function jupiterTex() {
  return makeCanvasTex(1024, 512, (g, w, h) => {
    const bands = [
      [0.00, '#c7a98a'], [0.10, '#e8d7c1'], [0.18, '#b97852'], [0.27, '#e2cdb0'],
      [0.36, '#c48358'], [0.45, '#f0e2ce'], [0.55, '#b66d46'], [0.64, '#e5cfb4'],
      [0.74, '#9f6142'], [0.84, '#d9bf9f'], [0.93, '#b57b58'], [1.00, '#967760'],
    ];
    const gr = g.createLinearGradient(0, 0, 0, h);
    bands.forEach(([p, col]) => gr.addColorStop(p, col));
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);

    // Subtle zonal swirls
    for (let i = 0; i < 42; i++) {
      const y = (i / 42) * h;
      g.strokeStyle = i % 2 ? 'rgba(255,244,226,0.16)' : 'rgba(120,62,36,0.16)';
      g.lineWidth = 4 + (i % 5) * 2;
      g.beginPath();
      for (let x = 0; x <= w; x += 24) {
        const dy = Math.sin(x * 0.025 + i * 1.3) * 4 + Math.cos(x * 0.06 - i) * 2;
        if (x === 0) g.moveTo(x, y + dy);
        else g.lineTo(x, y + dy);
      }
      g.stroke();
    }

    // Great Red Spot
    g.save();
    g.translate(w * 0.62, h * 0.63);
    const rg = g.createRadialGradient(0, 0, 8, 0, 0, 56);
    rg.addColorStop(0, '#d95d3e');
    rg.addColorStop(0.65, '#b9482e');
    rg.addColorStop(1, 'rgba(185,72,46,0)');
    g.fillStyle = rg;
    g.beginPath();
    g.ellipse(0, 0, 58, 32, -0.06, 0, Math.PI * 2);
    g.fill();
    g.restore();
  });
}

function europaTex() {
  return makeCanvasTex(1024, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#eef7ff');
    gr.addColorStop(0.5, '#cde6fa');
    gr.addColorStop(1, '#dceeff');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);

    // Soft icy patches (blue-white palette)
    let sd = 19;
    const R = () => (sd = (sd * 9301 + 49297) % 233280) / 233280;
    for (let i = 0; i < 60; i++) {
      const x = R() * w, y = R() * h, rx = 30 + R() * 90, ry = 18 + R() * 50;
      g.fillStyle = i % 2 ? 'rgba(126,186,232,0.22)' : 'rgba(255,255,255,0.35)';
      g.beginPath();
      g.ellipse(x, y, rx, ry, R() * Math.PI, 0, Math.PI * 2);
      g.fill();
    }

    // Crisscrossing icy lineae fractures
    for (let i = 0; i < 48; i++) {
      g.strokeStyle = i % 3 === 0 ? 'rgba(55,108,164,0.58)' : 'rgba(92,148,196,0.42)';
      g.lineWidth = i % 4 === 0 ? 3.2 : 1.6;
      g.beginPath();
      let x = R() * w, y = R() * h;
      g.moveTo(x, y);
      const ang = R() * Math.PI * 2;
      for (let s = 1; s <= 5; s++) {
        x += Math.cos(ang + (R() - 0.5) * 0.35) * 70;
        y += Math.sin(ang + (R() - 0.5) * 0.35) * 42;
        g.lineTo(x, y);
      }
      g.stroke();
    }
  });
}

function ioTex() {
  return makeCanvasTex(1024, 512, (g, w, h) => {
    g.fillStyle = PALETTE.io.base;
    g.fillRect(0, 0, w, h);
    let sd = 41;
    const R = () => (sd = (sd * 9301 + 49297) % 233280) / 233280;
    for (let i = 0; i < 95; i++) {
      const x = R() * w, y = R() * h, r = 14 + R() * 56;
      g.fillStyle = ['#e67e22', '#f7dc6f', '#d35400', '#f4b942'][i % 4];
      g.globalAlpha = 0.45 + R() * 0.35;
      g.beginPath();
      g.ellipse(x, y, r, r * (0.55 + R() * 0.5), R() * Math.PI, 0, Math.PI * 2);
      g.fill();
    }
    // Dark volcanic calderas with orange rings
    g.globalAlpha = 1;
    for (let i = 0; i < 24; i++) {
      const x = R() * w, y = 40 + R() * (h - 80), r = 6 + R() * 14;
      g.strokeStyle = '#ff521b';
      g.lineWidth = 3;
      g.beginPath();
      g.arc(x, y, r + 4, 0, Math.PI * 2);
      g.stroke();
      g.fillStyle = '#3b1d0c';
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
    }
  });
}

function ganymedeTex() {
  return makeCanvasTex(1024, 512, (g, w, h) => {
    g.fillStyle = PALETTE.ganymede.base;
    g.fillRect(0, 0, w, h);
    let sd = 73;
    const R = () => (sd = (sd * 9301 + 49297) % 233280) / 233280;
    for (let i = 0; i < 70; i++) {
      g.fillStyle = i % 2 ? 'rgba(90,98,110,0.45)' : 'rgba(205,214,225,0.32)';
      g.beginPath();
      g.ellipse(R() * w, R() * h, 20 + R() * 75, 14 + R() * 45, R() * 3, 0, Math.PI * 2);
      g.fill();
    }
    for (let i = 0; i < 40; i++) {
      const x = R() * w, y = R() * h, r = 5 + R() * 16;
      g.strokeStyle = 'rgba(230,238,248,0.45)';
      g.lineWidth = 2;
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.stroke();
    }
  });
}

function callistoTex() {
  return makeCanvasTex(1024, 512, (g, w, h) => {
    g.fillStyle = PALETTE.callisto.base;
    g.fillRect(0, 0, w, h);
    let sd = 109;
    const R = () => (sd = (sd * 9301 + 49297) % 233280) / 233280;
    for (let i = 0; i < 120; i++) {
      const x = R() * w, y = R() * h, r = 4 + R() * 20;
      g.fillStyle = 'rgba(28,25,24,0.6)';
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = 'rgba(155,148,140,0.42)';
      g.lineWidth = 1.6;
      g.beginPath();
      g.arc(x, y, r + 1.5, 0, Math.PI * 2);
      g.stroke();
    }
  });
}

function questionSpriteTex(color = '#9ad8ff') {
  return makeCanvasTex(256, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.font = '900 180px InterB, Arial Black, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    g.lineWidth = 22;
    g.strokeStyle = '#151924';
    g.strokeText('?', w / 2, h / 2 + 8);
    g.fillStyle = color;
    g.fillText('?', w / 2, h / 2 + 8);
  });
}

function boardFourMoonsTex() {
  return makeCanvasTex(1024, 512, (g, w, h) => {
    g.fillStyle = '#18212e';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#4b637d';
    g.lineWidth = 14;
    g.strokeRect(10, 10, w - 20, h - 20);

    // Subtle grid
    g.strokeStyle = 'rgba(140,180,220,0.12)';
    g.lineWidth = 2;
    for (let x = 64; x < w; x += 64) { g.beginPath(); g.moveTo(x, 20); g.lineTo(x, h - 20); g.stroke(); }
    for (let y = 64; y < h; y += 64) { g.beginPath(); g.moveTo(20, y); g.lineTo(w - 20, y); g.stroke(); }

    g.fillStyle = '#e8f1fa';
    g.font = 'bold 42px InterB, Arial, sans-serif';
    g.textAlign = 'center';
    g.fillText('4 BULAN BESAR JUPITER', w / 2, 78);

    const moons = [
      { name: 'Io', r: 58, col: PALETTE.io.base, ring: PALETTE.io.orange },
      { name: 'Europa', r: 54, col: PALETTE.europa.ice, ring: PALETTE.europa.glow, hi: true },
      { name: 'Ganymede', r: 78, col: PALETTE.ganymede.base, ring: PALETTE.ganymede.field },
      { name: 'Callisto', r: 68, col: PALETTE.callisto.base, ring: '#7a746e' },
    ];
    moons.forEach((m, i) => {
      const cx = 145 + i * 245, cy = 275;
      if (m.hi) {
        g.strokeStyle = '#9ad8ff';
        g.lineWidth = 6;
        g.setLineDash([12, 8]);
        g.beginPath();
        g.arc(cx, cy, m.r + 22, 0, Math.PI * 2);
        g.stroke();
        g.setLineDash([]);
      }
      g.fillStyle = m.col;
      g.beginPath();
      g.arc(cx, cy, m.r, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = m.ring;
      g.lineWidth = 7;
      g.stroke();

      g.fillStyle = m.hi ? '#9ad8ff' : '#dce6f0';
      g.font = 'bold 34px InterB, Arial, sans-serif';
      g.fillText(m.name, cx, 425);
    });
  });
}

function requestMonitorTex() {
  return makeCanvasTex(1024, 640, (g, w, h) => {
    g.fillStyle = '#111622';
    g.fillRect(0, 0, w, h);

    // Card container
    g.fillStyle = '#1c2436';
    g.strokeStyle = '#4e73a8';
    g.lineWidth = 6;
    g.beginPath();
    g.roundRect(64, 72, w - 128, h - 144, 34);
    g.fill();
    g.stroke();

    // Header badge
    g.fillStyle = '#2d5c9e';
    g.beginPath();
    g.roundRect(108, 114, 240, 56, 28);
    g.fill();
    g.fillStyle = '#ffffff';
    g.font = 'bold 28px InterB, Arial, sans-serif';
    g.textAlign = 'center';
    g.fillText('REQUEST', 228, 152);

    // Avatar + Handle
    g.fillStyle = '#7ebae8';
    g.beginPath();
    g.arc(154, 250, 44, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#111622';
    g.font = 'bold 40px InterB, Arial, sans-serif';
    g.fillText('P', 154, 264);

    g.textAlign = 'left';
    g.fillStyle = '#9ad8ff';
    g.font = 'bold 40px InterB, Arial, sans-serif';
    g.fillText('@PAK_KORO_sensei12', 220, 264);

    // Comment text (exact from narration)
    g.fillStyle = '#f5f8fc';
    g.font = 'bold 48px InterB, Arial, sans-serif';
    g.fillText('"Apa ada makhluk hidup', 110, 385);
    g.fillText('di sana?"', 110, 452);

    // Reply line (exact from narration)
    g.fillStyle = '#ffd166';
    g.font = 'bold 38px InterB, Arial, sans-serif';
    g.fillText('Jawaban: belum tahu.', 110, 526);
  });
}

function iceSurfaceTex() {
  return makeCanvasTex(1024, 1024, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, w * 0.6);
    gr.addColorStop(0, '#d8f0ff');
    gr.addColorStop(0.55, '#99cceb');
    gr.addColorStop(1, '#4c82b0');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);

    let sd = 31;
    const R = () => (sd = (sd * 9301 + 49297) % 233280) / 233280;
    for (let i = 0; i < 65; i++) {
      g.strokeStyle = i % 2 ? 'rgba(255,255,255,0.65)' : 'rgba(26,78,128,0.5)';
      g.lineWidth = i % 3 === 0 ? 4 : 2;
      g.beginPath();
      let x = R() * w, y = R() * h;
      g.moveTo(x, y);
      for (let k = 0; k < 4; k++) {
        x += (R() - 0.5) * 260;
        y += (R() - 0.5) * 260;
        g.lineTo(x, y);
      }
      g.stroke();
    }
  });
}

export function buildEuropaWorld(scene) {
  const texJupiter = jupiterTex();
  const texEuropa = europaTex();
  const texIo = ioTex();
  const texGanymede = ganymedeTex();
  const texCallisto = callistoTex();

  // 1. Starfield (space shots)
  const spaceGroup = new THREE.Group();
  const starN = 1400;
  const starPos = new Float32Array(starN * 3);
  let sd = 1337;
  const rnd = () => (sd = (sd * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < starN; i++) {
    const r = 38 + rnd() * 65;
    const th = rnd() * Math.PI * 2;
    const ph = Math.acos(2 * rnd() - 1);
    starPos[i * 3] = r * Math.sin(ph) * Math.cos(th);
    starPos[i * 3 + 1] = r * Math.cos(ph);
    starPos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const stars = new THREE.Points(
    starGeo,
    new THREE.PointsMaterial({ color: '#dceeff', size: 0.22, sizeAttenuation: true, transparent: true, opacity: 0.9 })
  );
  spaceGroup.add(stars);
  scene.add(spaceGroup);

  // 2. Giant Jupiter (Shot 1 & 2)
  const jupiter = new THREE.Mesh(
    new THREE.SphereGeometry(4.2, 64, 48),
    new THREE.MeshStandardMaterial({ map: texJupiter, roughness: 0.85, metalness: 0.0 })
  );
  jupiter.receiveShadow = false;
  scene.add(jupiter);

  // 3. Four-moon orbital system around Jupiter (Shot 2)
  const orbitSystem = new THREE.Group();
  const orbitDefs = [
    { key: 'io', r: 0.30, dist: 5.6, speed: 1.05, phase: 0.4, map: texIo },
    { key: 'europa', r: 0.28, dist: 6.9, speed: 0.72, phase: 1.55, map: texEuropa },
    { key: 'ganymede', r: 0.44, dist: 8.4, speed: 0.48, phase: 2.8, map: texGanymede },
    { key: 'callisto', r: 0.38, dist: 10.0, speed: 0.32, phase: 4.3, map: texCallisto },
  ];
  const orbitMoons = {};
  orbitDefs.forEach((d) => {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(d.dist, d.key === 'europa' ? 0.032 : 0.015, 8, 96),
      new THREE.MeshBasicMaterial({
        color: d.key === 'europa' ? PALETTE.europa.glow : '#5d7599',
        transparent: true,
        opacity: d.key === 'europa' ? 0.9 : 0.35,
      })
    );
    ring.rotation.x = Math.PI / 2;
    orbitSystem.add(ring);

    const m = new THREE.Mesh(
      new THREE.SphereGeometry(d.r, 32, 24),
      new THREE.MeshStandardMaterial({ map: d.map, roughness: 0.75, metalness: 0.0 })
    );
    orbitSystem.add(m);
    orbitMoons[d.key] = { mesh: m, def: d };
  });

  // Highlight reticle around Europa in orbit (Shot 2)
  const europaHighlight = new THREE.Group();
  const hlRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.56, 0.035, 12, 48),
    new THREE.MeshBasicMaterial({ color: new THREE.Color('#9ad8ff').multiplyScalar(1.5), toneMapped: false })
  );
  europaHighlight.add(hlRing);
  orbitSystem.add(europaHighlight);
  scene.add(orbitSystem);

  // 4. Europa Cutaway Diagram (Shot 4: ice sphere + dashed ocean line underneath + '?')
  const europaCutaway = new THREE.Group();
  const iceShell = new THREE.Mesh(
    new THREE.SphereGeometry(1.55, 48, 36, 0, Math.PI * 1.5),
    new THREE.MeshStandardMaterial({ map: texEuropa, roughness: 0.55, metalness: 0.05, side: THREE.DoubleSide })
  );
  iceShell.rotation.y = -Math.PI * 0.25;
  europaCutaway.add(iceShell);

  // Subsurface salty ocean layer (blue)
  const oceanSphere = new THREE.Mesh(
    new THREE.SphereGeometry(1.26, 40, 32),
    new THREE.MeshStandardMaterial({
      color: PALETTE.europa.ocean,
      emissive: '#0c3b6e',
      emissiveIntensity: 0.45,
      roughness: 0.25,
      transparent: true,
      opacity: 0.88,
    })
  );
  europaCutaway.add(oceanSphere);

  // Inner rocky core
  const coreSphere = new THREE.Mesh(
    new THREE.SphereGeometry(0.72, 28, 20),
    new THREE.MeshStandardMaterial({ color: '#5b616b', roughness: 0.9 })
  );
  europaCutaway.add(coreSphere);

  // Dashed ocean rings under the ice
  const dashedRings = [];
  for (const r of [1.14, 1.28, 1.40]) {
    const pts = [];
    for (let i = 0; i <= 72; i++) {
      const a = (i / 72) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, 0.04));
    }
    const g = new THREE.BufferGeometry().setFromPoints(pts);
    const line = new THREE.Line(
      g,
      new THREE.LineDashedMaterial({ color: '#9ad8ff', dashSize: 0.18, gapSize: 0.12 })
    );
    line.computeLineDistances();
    europaCutaway.add(line);
    dashedRings.push(line);
  }

  const qMarkTex = questionSpriteTex('#9ad8ff');
  const cutawayQ = new THREE.Sprite(new THREE.SpriteMaterial({ map: qMarkTex, transparent: true }));
  cutawayQ.scale.set(0.95, 0.95, 1);
  cutawayQ.position.set(0.62, 0.42, 1.35);
  europaCutaway.add(cutawayQ);
  scene.add(europaCutaway);

  // 5. Io Volcanic Set (Shot 6: yellow-orange Io + volcano cone + erupting plume)
  const ioGroup = new THREE.Group();
  const ioSurface = new THREE.Mesh(
    new THREE.SphereGeometry(2.6, 48, 36),
    new THREE.MeshStandardMaterial({ map: texIo, roughness: 0.82 })
  );
  ioSurface.position.set(0, -2.55, 0);
  ioSurface.receiveShadow = true;
  ioGroup.add(ioSurface);

  const volcano = new THREE.Mesh(
    new THREE.ConeGeometry(0.75, 0.85, 24, 1, false),
    new THREE.MeshStandardMaterial({ color: '#b85418', roughness: 0.9 })
  );
  volcano.position.set(-0.55, 0.28, -0.55);
  ioGroup.add(volcano);

  const craterGlow = new THREE.Mesh(
    new THREE.CircleGeometry(0.2, 16),
    new THREE.MeshBasicMaterial({ color: new THREE.Color('#ff6a1a').multiplyScalar(1.8), toneMapped: false })
  );
  craterGlow.rotation.x = -Math.PI / 2;
  craterGlow.position.set(-0.55, 0.71, -0.55);
  ioGroup.add(craterGlow);

  const plumeParticles = [];
  for (let i = 0; i < 28; i++) {
    const p = new THREE.Mesh(
      new THREE.SphereGeometry(0.08 + (i % 4) * 0.025, 10, 8),
      new THREE.MeshBasicMaterial({
        color: i % 2 ? new THREE.Color('#ff5a1f').multiplyScalar(1.6) : new THREE.Color('#ffd147').multiplyScalar(1.4),
        transparent: true,
        opacity: 0.92,
        toneMapped: false,
      })
    );
    ioGroup.add(p);
    plumeParticles.push(p);
  }
  scene.add(ioGroup);

  // 6. Ganymede + 3D Dipole Magnetic Field Lines (Shot 7 & 17)
  const ganymedeGroup = new THREE.Group();
  const ganymedeMesh = new THREE.Mesh(
    new THREE.SphereGeometry(1.65, 48, 36),
    new THREE.MeshStandardMaterial({ map: texGanymede, roughness: 0.8 })
  );
  ganymedeGroup.add(ganymedeMesh);

  const magLinesGroup = new THREE.Group();
  const fieldMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(PALETTE.ganymede.field).multiplyScalar(1.35),
    transparent: true,
    opacity: 0.82,
    toneMapped: false,
  });
  for (let k = 0; k < 8; k++) {
    const az = (k / 8) * Math.PI * 2;
    const pts = [];
    const L = k % 2 === 0 ? 3.2 : 2.55;
    for (let s = 0; s <= 40; s++) {
      const lat = -Math.PI * 0.44 + (s / 40) * Math.PI * 0.88;
      const rad = L * Math.cos(lat) * Math.cos(lat);
      const rClamped = Math.max(1.52, rad);
      pts.push(new THREE.Vector3(
        Math.cos(az) * rClamped * Math.cos(lat),
        rClamped * Math.sin(lat),
        Math.sin(az) * rClamped * Math.cos(lat)
      ));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    magLinesGroup.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 36, 0.024, 6, false), fieldMat));
  }
  ganymedeGroup.add(magLinesGroup);
  scene.add(ganymedeGroup);

  // 7. Callisto Dark Cratered Moon (Shot 8)
  const callistoGroup = new THREE.Group();
  const callistoMesh = new THREE.Mesh(
    new THREE.SphereGeometry(1.5, 48, 36),
    new THREE.MeshStandardMaterial({ map: texCallisto, roughness: 0.94, metalness: 0.0 })
  );
  callistoGroup.add(callistoMesh);
  scene.add(callistoGroup);

  // 8. Europa Hero Sphere (Shot 9, 10, 17)
  const europaHero = new THREE.Mesh(
    new THREE.SphereGeometry(1.35, 56, 40),
    new THREE.MeshStandardMaterial({ map: texEuropa, roughness: 0.52, metalness: 0.04 })
  );
  scene.add(europaHero);

  // 9. Simple Europa Clipper Spacecraft (Shot 10: box bus + dish + 2 long solar arrays)
  const clipper = new THREE.Group();
  const bus = new THREE.Mesh(
    new THREE.BoxGeometry(0.48, 0.62, 0.42),
    new THREE.MeshStandardMaterial({ color: '#d8b45c', roughness: 0.35, metalness: 0.72 })
  );
  clipper.add(bus);

  const dish = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.05, 0.14, 24),
    new THREE.MeshStandardMaterial({ color: '#e6ecf5', roughness: 0.4, metalness: 0.3 })
  );
  dish.position.set(0, 0.38, 0);
  clipper.add(dish);

  const panelMat = new THREE.MeshStandardMaterial({ color: '#1b4f8c', emissive: '#0c274a', roughness: 0.25, metalness: 0.65 });
  const frameMat = new THREE.MeshStandardMaterial({ color: '#cfd8e3', roughness: 0.4, metalness: 0.7 });
  for (const sx of [-1, 1]) {
    const armBar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.45, 8), frameMat);
    armBar.rotation.z = Math.PI / 2;
    armBar.position.set(sx * 0.42, 0, 0);
    clipper.add(armBar);

    const panel = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.38, 0.025), panelMat);
    panel.position.set(sx * 1.38, 0, 0);
    clipper.add(panel);
  }
  scene.add(clipper);

  // 10. Mission Control Interior Set (Shots 3, 5, 11, 14, 15, 16)
  const missionControl = new THREE.Group();
  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(14, 0.12, 12),
    new THREE.MeshStandardMaterial({ color: PALETTE.interior.floor, roughness: 0.68 })
  );
  floor.position.set(0, -0.06, 0);
  floor.receiveShadow = true;
  missionControl.add(floor);

  const backWall = new THREE.Mesh(
    new THREE.BoxGeometry(14, 5.4, 0.2),
    new THREE.MeshStandardMaterial({ color: PALETTE.interior.wall, roughness: 0.85 })
  );
  backWall.position.set(0, 2.7, -3.2);
  backWall.receiveShadow = true;
  missionControl.add(backWall);

  const sideWallL = new THREE.Mesh(
    new THREE.BoxGeometry(0.2, 5.4, 12),
    new THREE.MeshStandardMaterial({ color: PALETTE.interior.wallWarm, roughness: 0.85 })
  );
  sideWallL.position.set(-5.2, 2.7, 0);
  sideWallL.receiveShadow = true;
  missionControl.add(sideWallL);

  const sideWallR = sideWallL.clone();
  sideWallR.position.x = 5.2;
  missionControl.add(sideWallR);

  // Mission Control Desk Console
  const desk = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 0.86, 0.95),
    new THREE.MeshStandardMaterial({ color: PALETTE.interior.console, roughness: 0.6, metalness: 0.15 })
  );
  desk.position.set(0, 0.43, -1.65);
  desk.castShadow = true;
  desk.receiveShadow = true;
  missionControl.add(desk);

  // Small console screens
  for (const x of [-1.25, 0, 1.25]) {
    const mon = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 0.36, 0.04),
      new THREE.MeshStandardMaterial({ color: '#1b2838', emissive: '#2c5d8f', emissiveIntensity: 0.35, roughness: 0.3 })
    );
    mon.position.set(x, 1.05, -1.85);
    mon.rotation.x = -0.18;
    missionControl.add(mon);
  }

  // Four-Moons Presentation Board (Shot 3)
  const fourMoonsBoard = new THREE.Mesh(
    new THREE.PlaneGeometry(3.1, 1.55),
    new THREE.MeshBasicMaterial({ map: boardFourMoonsTex() })
  );
  fourMoonsBoard.position.set(0.35, 2.1, -3.06);
  missionControl.add(fourMoonsBoard);

  // Request Comment Monitor (Shot 16)
  const commentMonitor = new THREE.Mesh(
    new THREE.PlaneGeometry(2.65, 1.66),
    new THREE.MeshBasicMaterial({ map: requestMonitorTex() })
  );
  commentMonitor.position.set(0.0, 2.05, -3.02);
  commentMonitor.visible = false;
  missionControl.add(commentMonitor);
  scene.add(missionControl);

  // 11. Frozen Lake Set (Shots 12 & 13)
  const frozenLake = new THREE.Group();
  const icePlane = new THREE.Mesh(
    new THREE.CircleGeometry(6.5, 48),
    new THREE.MeshStandardMaterial({
      map: iceSurfaceTex(),
      roughness: 0.22,
      metalness: 0.08,
      transparent: true,
      opacity: 0.78,
    })
  );
  icePlane.rotation.x = -Math.PI / 2;
  icePlane.receiveShadow = true;
  frozenLake.add(icePlane);

  const deepWater = new THREE.Mesh(
    new THREE.CircleGeometry(6.8, 48),
    new THREE.MeshStandardMaterial({ color: '#0c2f59', emissive: '#072244', roughness: 0.35 })
  );
  deepWater.rotation.x = -Math.PI / 2;
  deepWater.position.y = -0.58;
  frozenLake.add(deepWater);

  // Acoustic / water ripple rings beneath the ice
  const ripples = [];
  for (let i = 0; i < 4; i++) {
    const rp = new THREE.Mesh(
      new THREE.RingGeometry(0.35, 0.42, 40),
      new THREE.MeshBasicMaterial({ color: '#7fd0ff', transparent: true, opacity: 0.7, side: THREE.DoubleSide })
    );
    rp.rotation.x = -Math.PI / 2;
    rp.position.y = -0.22;
    frozenLake.add(rp);
    ripples.push(rp);
  }

  const underIceQ = new THREE.Sprite(new THREE.SpriteMaterial({ map: qMarkTex, transparent: true }));
  underIceQ.scale.set(0.85, 0.85, 1);
  underIceQ.position.set(0.35, -0.35, 0.55);
  frozenLake.add(underIceQ);
  scene.add(frozenLake);

  // Helper: hide all sets before each shot configures its active elements
  const ALL_GROUPS = [
    spaceGroup,
    jupiter,
    orbitSystem,
    europaCutaway,
    ioGroup,
    ganymedeGroup,
    callistoGroup,
    europaHero,
    clipper,
    missionControl,
    frozenLake,
  ];

  function hideAll() {
    ALL_GROUPS.forEach((g) => (g.visible = false));
    fourMoonsBoard.visible = false;
    commentMonitor.visible = false;
    underIceQ.visible = false;
  }

  function updateOrbit(t) {
    orbitDefs.forEach((d) => {
      const a = d.phase + t * d.speed;
      const m = orbitMoons[d.key].mesh;
      m.position.set(Math.cos(a) * d.dist, 0, Math.sin(a) * d.dist);
      m.rotation.y = t * 0.5;
    });
    const euPos = orbitMoons.europa.mesh.position;
    europaHighlight.position.copy(euPos);
    hlRing.scale.setScalar(1 + 0.1 * Math.sin(t * 7));
  }

  function updateVolcano(t) {
    plumeParticles.forEach((p, i) => {
      const cycle = ((t * 1.35 + i / plumeParticles.length) % 1 + 1) % 1;
      const ang = i * 2.39996;
      const spread = 0.08 + cycle * 0.65;
      p.position.set(
        -0.55 + Math.cos(ang) * spread,
        0.72 + cycle * 2.2 - cycle * cycle * 0.6,
        -0.55 + Math.sin(ang) * spread
      );
      p.scale.setScalar(0.5 + cycle * 1.25);
      p.material.opacity = (1 - cycle) * 0.95;
    });
  }

  function updateRipples(t) {
    ripples.forEach((rp, i) => {
      const u = ((t * 0.55 + i / ripples.length) % 1 + 1) % 1;
      rp.scale.setScalar(0.5 + u * 4.5);
      rp.material.opacity = (1 - u) * 0.72;
    });
  }

  return {
    PALETTE,
    spaceGroup,
    stars,
    jupiter,
    orbitSystem,
    orbitMoons,
    europaHighlight,
    europaCutaway,
    dashedRings,
    cutawayQ,
    ioGroup,
    ganymedeGroup,
    magLinesGroup,
    callistoGroup,
    europaHero,
    clipper,
    missionControl,
    fourMoonsBoard,
    commentMonitor,
    frozenLake,
    underIceQ,
    hideAll,
    updateOrbit,
    updateVolcano,
    updateRipples,
  };
}
