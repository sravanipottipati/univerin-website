// The 3D town on the home page. Everything is drawn from simple shapes in code, so there are
// no model files to download. setProgress(0..1) follows the page scroll:
// 0 town from above, ~.3 restaurant, ~.6 riding, 1 customer's home at night.
import {
  AdditiveBlending, BoxGeometry, BufferGeometry, CanvasTexture, CapsuleGeometry, Color, ConeGeometry, CurvePath, CylinderGeometry,
  DirectionalLight, DoubleSide, Float32BufferAttribute, Fog, Group, HemisphereLight, InstancedMesh, LineCurve3, Mesh, MeshBasicMaterial,
  MeshLambertMaterial, Object3D, PCFSoftShadowMap, PerspectiveCamera, PlaneGeometry, PointLight, QuadraticBezierCurve3, Scene,
  SphereGeometry, Sprite, SpriteMaterial, SRGBColorSpace, TextureLoader, TorusGeometry, Vector3, WebGLRenderer,
} from 'three';

const ROADS_X = [-100, -80, -60, -40, -20, 0, 20, 40, 60, 80, 100];
const ROADS_Z = [-70, -50, -30, -10, 10, 30, 50];
const ROAD = 5.4;
const WALLS = ['#ffffff', '#ffd7a3', '#f7a98c', '#ffc46b', '#f3f6ff', '#ef8f7d', '#cfe0ff', '#ffe6c4', '#6ea3ff', '#e87f86'];
const AWN = ['#d3476f', '#1669ef', '#ffb648', '#ef6f5f', '#0f8f86'];

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (a, b, v) => { const x = clamp((v - a) / (b - a)); return x * x * (3 - 2 * x); };
const mix = (a, b, k) => a + (b - a) * k;

function random(seed) {
  let s = seed;
  return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// Many coloured boxes (or other shapes) in one draw call.
class Batch {
  constructor(geometry, material) { this.g = geometry; this.m = material; this.items = []; }
  add(x, y, z, sx, sy, sz, color, ry = 0) { this.items.push([x, y, z, sx, sy, sz, color, ry]); }
  build(scene, { cast = false, receive = false } = {}) {
    const mesh = new InstancedMesh(this.g, this.m, this.items.length);
    const o = new Object3D(); const c = new Color();
    this.items.forEach(([x, y, z, sx, sy, sz, color, ry], i) => {
      o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.rotation.set(0, ry, 0); o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix); if (color) mesh.setColorAt(i, c.set(color));
    });
    mesh.castShadow = cast; mesh.receiveShadow = receive; mesh.frustumCulled = false;
    scene.add(mesh);
    return mesh;
  }
}

function glowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d'); const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  return new CanvasTexture(c);
}

function signTexture(text, bg, fg) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 192;
  const x = c.getContext('2d'); x.fillStyle = bg; x.fillRect(0, 0, 1024, 192);
  x.fillStyle = fg; x.font = "800 128px 'Anek Telugu', system-ui, sans-serif"; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 512, 106, 960);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4;
  return t;
}

function route() {
  const pts = [[-30, 10], [0, 10], [0, -10], [20, -10], [20, -30], [27.2, -30]].map(([x, z]) => new Vector3(x, 0, z));
  const path = new CurvePath(); const r = 3.2; let from = pts[0];
  for (let i = 1; i < pts.length; i += 1) {
    const p = pts[i];
    if (i === pts.length - 1) { path.add(new LineCurve3(from, p)); break; }
    const a = p.clone().add(pts[i - 1].clone().sub(p).setLength(r)); const b = p.clone().add(pts[i + 1].clone().sub(p).setLength(r));
    path.add(new LineCurve3(from, a)); path.add(new QuadraticBezierCurve3(a, p, b)); from = b;
  }
  return path;
}

export default function createTown(canvas, { logoUrl, phone = false, still = false, onReady } = {}) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, phone ? 1.5 : 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFSoftShadowMap;

  const scene = new Scene();
  scene.fog = new Fog('#ffab86', 78, 185);
  const camera = new PerspectiveCamera(phone ? 50 : 38, 1, 0.3, 320);
  const sky = new HemisphereLight('#dfeaff', '#5b7fe0', 2.1); scene.add(sky);
  const sun = new DirectionalLight('#ffd2a0', 2.6); sun.position.set(-58, 44, 46); sun.castShadow = true;
  sun.shadow.mapSize.set(phone ? 1024 : 2048, phone ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -62, right: 62, top: 55, bottom: -55, near: 10, far: 190 }); sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.06;
  scene.add(sun);

  const rnd = random(11);
  const cube = new BoxGeometry(1, 1, 1);
  const solid = new Batch(cube, new MeshLambertMaterial());
  const flat = new Batch(cube, new MeshLambertMaterial());
  const litMat = new MeshBasicMaterial({ color: '#ffe2a6' });
  const lit = new Batch(cube, litMat);
  const round = new Batch(new CylinderGeometry(0.5, 0.5, 1, 14), new MeshLambertMaterial());
  const leaf = new Batch(new ConeGeometry(0.5, 1, 7), new MeshLambertMaterial());
  const ball = new Batch(new SphereGeometry(0.5, 12, 9), new MeshLambertMaterial());

  // ground, roads
  const ground = new Mesh(new PlaneGeometry(700, 700), new MeshLambertMaterial({ color: '#8fa4f5' }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.06; ground.receiveShadow = true; scene.add(ground);
  ROADS_X.forEach((x) => flat.add(x, -0.02, -10, ROAD, 0.06, 160, '#2148a8'));
  ROADS_Z.forEach((z) => flat.add(0, -0.02, z, 240, 0.06, ROAD, '#2148a8'));
  ROADS_X.forEach((x) => { for (let z = -58; z < 60; z += 4) if (!ROADS_Z.some((r) => Math.abs(r - z) < 4)) flat.add(x, 0.02, z, 0.16, 0.02, 1.6, '#86aefc'); });
  ROADS_Z.forEach((z) => { for (let x = -70; x < 72; x += 4) if (!ROADS_X.some((r) => Math.abs(r - x) < 4)) flat.add(x, 0.02, z, 1.6, 0.02, 0.16, '#86aefc'); });

  const palm = (x, z, h) => {
    round.add(x, h / 2, z, 0.28, h, 0.28, '#8a5a3c');
    for (let i = 0; i < 7; i += 1) { const a = (i / 7) * Math.PI * 2 + x; solid.add(x + Math.cos(a) * 0.95, h + 0.05, z + Math.sin(a) * 0.95, 2, 0.09, 0.5, i % 2 ? '#12806f' : '#1c9a7c', -a); }
    ball.add(x, h + 0.1, z, 0.6, 0.5, 0.6, '#0f6f63');
  };
  const tree = (x, z, s) => { round.add(x, s * 0.35, z, 0.22, s * 0.7, 0.22, '#8a5a3c'); ball.add(x, s, z, s * 1.1, s * 1.15, s * 1.1, '#189077'); ball.add(x + s * 0.3, s * 0.8, z + s * 0.2, s * 0.8, s * 0.8, s * 0.8, '#27a987'); };
  const lamps = [];
  const lamp = (x, z, dx, dz) => { round.add(x, 1.9, z, 0.12, 3.8, 0.12, '#16327a'); solid.add(x + dx * 0.45, 3.78, z + dz * 0.45, 0.12 + Math.abs(dx) * 0.9, 0.1, 0.12 + Math.abs(dz) * 0.9, '#16327a'); lit.add(x + dx * 0.85, 3.68, z + dz * 0.85, 0.42, 0.12, 0.42); lamps.push([x + dx * 0.85, 3.6, z + dz * 0.85]); };

  // one building; sides = which faces look at a road ('n' -z, 's' +z, 'e', 'w')
  const building = (cx, cz, w, d, h, faces) => {
    const wall = WALLS[Math.floor(rnd() * WALLS.length)];
    solid.add(cx, h / 2, cz, w, h, d, wall);
    solid.add(cx, h + 0.12, cz, w + 0.3, 0.26, d + 0.3, rnd() > 0.5 ? '#ffffff' : '#ffcf94');
    if (rnd() > 0.45) round.add(cx + w * 0.22, h + 0.85, cz - d * 0.2, 1.1, 1.2, 1.1, rnd() > 0.5 ? '#16327a' : '#1c2b4f');
    else if (rnd() > 0.5) solid.add(cx - w * 0.2, h + 0.7, cz + d * 0.15, w * 0.4, 1, d * 0.4, wall);
    const floors = Math.max(1, Math.floor((h - 1) / 1.9));
    ['n', 's', 'e', 'w'].forEach((f) => {
      const along = f === 'n' || f === 's' ? w : d; const n = Math.max(1, Math.floor(along / 1.7)); const step = along / n;
      const face = (u, y, su, sy, out, color, batch) => {
        if (f === 'n' || f === 's') batch.add(cx + u, y, cz + (f === 's' ? 1 : -1) * (d / 2 + out / 2), su, sy, out, color);
        else batch.add(cx + (f === 'e' ? 1 : -1) * (w / 2 + out / 2), y, cz + u, out, sy, su, color);
      };
      const shop = faces.includes(f) && h > 2.6;
      for (let fl = shop ? 1 : 0; fl < floors; fl += 1) for (let i = 0; i < n; i += 1) {
        const u = -along / 2 + step * (i + 0.5); const y = 1.2 + fl * 1.9;
        if (rnd() > 0.42) face(u, y, step * 0.5, 0.95, 0.08, null, lit); else face(u, y, step * 0.5, 0.95, 0.08, '#2c57bd', solid);
      }
      if (shop) {
        face(0, 0.85, along * 0.82, 1.5, 0.07, null, lit);
        const a = AWN[Math.floor(rnd() * AWN.length)]; const k = Math.max(4, Math.round(along / 0.8));
        for (let i = 0; i < k; i += 1) face(-along * 0.45 + (along * 0.9 / k) * (i + 0.5), 1.78, along * 0.9 / k, 0.2, 0.95, i % 2 ? '#ffffff' : a, solid);
      }
    });
  };

  const onRoute = route().getSpacedPoints(60);
  const special = { rest: [-30, 0], home: [30, -40], plazaA: [-30, 20], plazaB: [30, -20], green: [10, 0] };
  const is = (k, x, z) => special[k][0] === x && special[k][1] === z;
  for (let bx = -110; bx <= 110; bx += 20) for (let bz = -80; bz <= 60; bz += 20) {
    solid.add(bx, 0.06, bz, 20 - ROAD, 0.16, 20 - ROAD, '#b9cffb');
    if (is('plazaA', bx, bz) || is('plazaB', bx, bz) || is('green', bx, bz)) {
      flat.add(bx, 0.16, bz, 12, 0.06, 12, '#3fb694');
      (is('plazaA', bx, bz) ? [[-6.2, 5.8], [6.2, 5.8]] : is('green', bx, bz) ? [[-4, 4.5], [5, 5.5], [1, 6]] : [[6.2, 5.8]]).forEach(([x, z]) => palm(bx + x, bz + z, 3.6 + rnd() * 1.4));
      if (is('plazaA', bx, bz)) [[-4.6, -1], [4.8, 1.5]].forEach(([x, z]) => ball.add(bx + x, 0.5, bz + z, 1.5, 1, 1.5, '#1c9a7c'));
    } else {
      const s = 3.65;
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([i, j]) => {
        if (is('rest', bx, bz) && j === 1) return;
        if (is('home', bx, bz) && j === 1) return;
        const gone = rnd() > 0.93;
        if (gone) { tree(bx + i * s, bz + j * s, 2.2); tree(bx + i * s + 1.5, bz + j * s - 1.6, 1.6); return; }
        const x0 = bx + i * s, z0 = bz + j * s; const near = Math.abs(bx) < 50 && Math.abs(bz) < 50; const low = onRoute.some((r) => Math.hypot(r.x - x0, r.z - z0) < 10.5);
        building(bx + i * s, bz + j * s, 6 + rnd() * 1.1, 6 + rnd() * 1.1, low ? 2.9 + rnd() * 1.9 : near ? 3 + rnd() * 5.4 : 3 + rnd() * 8, [j > 0 ? 's' : 'n', i > 0 ? 'e' : 'w']);
      });
    }
    if (Math.abs(bx) < 60 && Math.abs(bz) < 50) { lamp(bx - 6.6, bz + 7, 0, 1); lamp(bx + 7, bz - 4, 1, 0); if (rnd() > 0.5) tree(bx + 6.6, bz + 6.6, 1.2); }
  }
  // hills behind the town
  const hill = new MeshLambertMaterial({ color: '#7d93f0' });
  [[-110, -120, 60], [-40, -135, 75], [40, -128, 62], [115, -110, 70], [-140, -40, 55], [145, -30, 60]].forEach(([x, z, r]) => { const m = new Mesh(new SphereGeometry(r, 24, 12), hill); m.scale.y = 0.42; m.position.set(x, -6, z); scene.add(m); });

  const part = (geo, color, x, y, z, parent = scene, basic = false) => {
    const m = new Mesh(geo, basic ? new MeshBasicMaterial({ color }) : new MeshLambertMaterial({ color })); m.position.set(x, y, z); m.castShadow = !basic; parent.add(m); return m;
  };
  const box = (w, h, d, ...rest) => part(new BoxGeometry(w, h, d), ...rest);

  // the restaurant, open to the street
  const R = new Group(); R.position.set(-30, 0.14, 3.6); scene.add(R);
  box(13, 0.3, 7, '#f3d3a6', 0, 0.02, 0, R); box(13, 6.4, 0.4, '#f7a27f', 0, 3.2, -3.3, R); box(0.4, 6.4, 7, '#f08d72', -6.4, 3.2, 0, R); box(0.4, 6.4, 7, '#f08d72', 6.4, 3.2, 0, R);
  box(13.2, 2.9, 7, '#f7a27f', 0, 5, 0, R); box(13.6, 0.35, 7.6, '#ffffff', 0, 6.55, 0, R);
  for (let i = 0; i < 5; i += 1) lit.add(-35 + i * 2.5, 5.75, 7.18, 1.3, 0.8, 0.1);
  box(12.2, 3.2, 0.1, '#ffd08a', 0, 1.8, -3.05, R, true);
  const sign = new Mesh(new PlaneGeometry(9.4, 1.36), new MeshBasicMaterial({ map: signTexture('BIRYANI HOUSE', '#b3274f', '#fff4dd') })); sign.position.set(0, 4.35, 3.62); R.add(sign);
  for (let i = 0; i < 12; i += 1) { const a = box(13 / 12, 0.12, 2.1, i % 2 ? '#ffffff' : '#d3476f', -6 + (13 / 12) * i + 0.04, 3.28, 4.3, R); a.rotation.x = 0.32; }
  box(10.4, 1.05, 1.3, '#8c2f4a', 0, 0.68, 1.7, R); box(10.8, 0.14, 1.6, '#fff1d8', 0, 1.26, 1.7, R);
  const pot = (x, s, rice) => {
    const p = new Group(); p.position.set(x, 1.33, 1.7); p.scale.setScalar(s); R.add(p);
    part(new CylinderGeometry(0.72, 0.5, 0.75, 22), '#d8862f', 0, 0.38, 0, p); const rim = part(new TorusGeometry(0.72, 0.07, 8, 26), '#ffc46b', 0, 0.76, 0, p); rim.rotation.x = Math.PI / 2;
    const heap = part(new SphereGeometry(0.66, 18, 10), rice, 0, 0.7, 0, p); heap.scale.y = 0.5;
    for (let i = 0; i < 9; i += 1) part(new SphereGeometry(0.08, 8, 6), i % 2 ? '#e2632b' : '#2fa36f', Math.cos(i * 2.4) * (0.12 + i * 0.05), 1.0 - i * 0.018, Math.sin(i * 2.4) * (0.12 + i * 0.05), p);
  };
  pot(-3.3, 1.25, '#fff0c9'); pot(-1.1, 1, '#ffb95c'); pot(0.9, 0.92, '#e5573d');
  for (let i = 0; i < 3; i += 1) { box(0.75, 0.62, 0.6, '#ffffff', 2.9 + i * 0.95, 1.64, 1.7, R); box(0.77, 0.16, 0.62, '#1669ef', 2.9 + i * 0.95, 1.6, 1.7, R); }
  const person = (shirt, skin, hat) => { const g = new Group(); part(new CapsuleGeometry(0.34, 0.62, 5, 12), shirt, 0, 1.2, 0, g); part(new CapsuleGeometry(0.22, 0.5, 4, 10), '#1b326f', 0, 0.48, 0, g); part(new SphereGeometry(0.3, 16, 12), skin, 0, 2.0, 0, g); if (hat) { part(new CylinderGeometry(0.31, 0.27, 0.42, 14), '#ffffff', 0, 2.36, 0, g); } else { const h = part(new SphereGeometry(0.32, 16, 10, 0, Math.PI * 2, 0, 1.7), '#2a1b1b', 0, 2.05, -0.03, g); h.castShadow = false; } return g; };
  const chef = person('#ffffff', '#9c5f40', true); chef.position.set(-1.9, 0.2, 0.1); R.add(chef);
  const helper = person('#1669ef', '#b0714d', false); helper.position.set(3.4, 0.2, 0.1); R.add(helper);

  // the customer's home
  const H = new Group(); H.position.set(30, 0.14, -36.6); scene.add(H);
  box(11, 4.2, 6.2, '#ffffff', 0, 2.1, 0, H); box(11.5, 0.35, 6.8, '#ffb648', 0, 4.35, 0, H); box(5.4, 2.5, 4.4, '#ffd7a3', -2.5, 5.7, -0.4, H); box(5.9, 0.3, 4.9, '#ffffff', -2.5, 7.05, -0.4, H);
  box(1.7, 2.7, 0.14, '#1669ef', 0.6, 1.4, 3.12, H); const doorway = box(1.35, 2.4, 0.06, '#ffcf7d', 0.6, 1.36, 3.22, H, true); part(new SphereGeometry(0.07, 8, 8), '#ffffff', 1.1, 1.35, 3.3, H);
  box(3.4, 0.2, 2, '#ffb648', 0.6, 3.2, 3.9, H); [-0.95, 2.15].forEach((x) => box(0.16, 3.1, 0.16, '#ffffff', x, 1.6, 4.75, H)); box(3.4, 0.18, 2, '#dbe6ff', 0.6, 0.08, 4, H);
  [[-3.6, 2.2], [4, 2.2]].forEach(([x, y]) => { lit.add(30 + x, y + 0.14, -33.44, 1.8, 1.4, 0.12); box(2.1, 0.12, 0.3, '#ffb648', x, y - 0.8, 3.2, H); });
  lit.add(27.5, 5.9, -34.76, 2.6, 1.2, 0.1);
  [[-5, 4.6], [-3.6, 4.7], [4.3, 4.6], [5.2, 4.2]].forEach(([x, z]) => ball.add(30 + x, 0.6, -36.6 + z, 1.2, 1.1, 1.2, '#27a987'));
  palm(37, -32.6, 4.6); palm(23.4, -32.4, 3.8);
  const buyer = person('#ef6f5f', '#a86a48', false); buyer.position.set(0.7, 0.16, 4.3); H.add(buyer);

  // the route: what the customer sees on the map, drawn on the road
  const path = route(); const N = 260;
  const ribbon = (width, y, color) => {
    const pos = [], idx = [];
    for (let i = 0; i <= N; i += 1) { const p = path.getPointAt(i / N); const t = path.getTangentAt(i / N); pos.push(p.x - t.z * width, y, p.z + t.x * width, p.x + t.z * width, y, p.z - t.x * width); if (i < N) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
    const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setIndex(idx);
    const m = new Mesh(g, new MeshBasicMaterial({ color, side: DoubleSide })); m.frustumCulled = false; scene.add(m); return m;
  };
  ribbon(0.62, 0.045, '#ffffff'); const ahead = ribbon(0.4, 0.065, '#ff8a4c');

  const glow = glowTexture();
  const halo = (x, y, z, size, color, parent = scene) => { const s = new Sprite(new SpriteMaterial({ map: glow, color, blending: AdditiveBlending, depthWrite: false, transparent: true, fog: false })); s.position.set(x, y, z); s.scale.setScalar(size); parent.add(s); return s; };
  const halos = lamps.map(([x, y, z]) => halo(x, y, z, 3.4, '#ffbe68'));
  const porch = halo(30.6, 2.6, -32.6, 6.5, '#ffb55a'); const kitchen = halo(-30, 2.4, 6.4, 9, '#ff9a45');
  const porchLight = new PointLight('#ffb765', 0, 16, 1.6); porchLight.position.set(30.6, 2.9, -31.6); scene.add(porchLight);
  const kitchenLight = new PointLight('#ffb765', 26, 15, 1.5); kitchenLight.position.set(-30, 2.9, 6.6); scene.add(kitchenLight);
  const steam = Array.from({ length: 12 }, (_, i) => { const s = halo(0, 0, 0, 1, '#ffffff', R); s.material.blending = 1; s.userData = { x: [-3.3, -1.1, 0.9][i % 3], o: i / 12 }; return s; });

  // destination pin
  const pin = new Group(); scene.add(pin); pin.position.set(30.6, 8.6, -33.4);
  part(new SphereGeometry(1.15, 24, 18), '#ef4e4e', 0, 1.5, 0, pin); const tip = part(new ConeGeometry(0.98, 1.9, 24), '#ef4e4e', 0, 0.1, 0, pin); tip.rotation.x = Math.PI; part(new SphereGeometry(0.5, 18, 12), '#ffffff', 0, 1.6, 0.85, pin); part(new SphereGeometry(0.5, 18, 12), '#ffffff', 0, 1.6, -0.85, pin);
  pin.children.forEach((m) => { m.castShadow = false; });

  // scooter and rider, facing +x
  const bike = new Group(); scene.add(bike); const B = new Group(); bike.add(B); B.scale.setScalar(0.92);
  const tyre = new TorusGeometry(0.3, 0.12, 10, 22);
  const wheels = [-0.85, 0.95].map((x) => { const w = new Group(); w.position.set(x, 0.42, 0); B.add(w); part(tyre, '#0b1a44', 0, 0, 0, w); const hub = part(new CylinderGeometry(0.2, 0.2, 0.12, 14), '#dfe8ff', 0, 0, 0, w); hub.rotation.x = Math.PI / 2; box(0.46, 0.05, 0.14, '#8ea9e8', 0, 0, 0, w); return w; });
  const red = '#f0604f';
  const tail = part(new CapsuleGeometry(0.34, 0.72, 6, 14), red, -0.62, 0.86, 0, B); tail.rotation.z = Math.PI / 2; tail.scale.z = 0.95;
  box(0.95, 0.14, 0.5, red, 0.24, 0.5, 0, B); const front = box(0.16, 1.15, 0.62, red, 0.78, 1.0, 0, B); front.rotation.z = 0.24; const fender = part(new SphereGeometry(0.42, 16, 8, 0, Math.PI * 2, 0, 1.2), red, 0.95, 0.5, 0, B); fender.scale.z = 0.55;
  box(0.95, 0.16, 0.5, '#16306e', -0.42, 1.2, 0, B); const bar = part(new CylinderGeometry(0.045, 0.045, 1, 8), '#16306e', 0.62, 1.6, 0, B); bar.rotation.x = Math.PI / 2; part(new SphereGeometry(0.17, 14, 10), '#fff0c2', 0.84, 1.42, 0, B, true);
  part(new CapsuleGeometry(0.3, 0.56, 6, 14), '#ffb02e', -0.3, 1.84, 0, B).rotation.z = -0.14;
  [-1, 1].forEach((s) => {
    const arm = part(new CapsuleGeometry(0.1, 0.66, 4, 8), '#f29a1c', 0.2, 1.86, s * 0.33, B); arm.rotation.z = 1.2; const thigh = part(new CapsuleGeometry(0.15, 0.5, 4, 8), '#1b3a86', -0.04, 1.33, s * 0.2, B); thigh.rotation.z = 1.45; const shin = part(new CapsuleGeometry(0.12, 0.5, 4, 8), '#1b3a86', 0.34, 0.94, s * 0.2, B); shin.rotation.z = 0.12; box(0.36, 0.14, 0.2, '#ffffff', 0.4, 0.62, s * 0.2, B);
  });
  part(new SphereGeometry(0.36, 20, 14), '#ffffff', -0.2, 2.55, 0, B); const visor = part(new SphereGeometry(0.33, 20, 12, -0.9, 1.8, 1.05, 0.75), '#16306e', -0.12, 2.56, 0, B); visor.rotation.y = Math.PI;
  const visor2 = box(0.14, 0.2, 0.46, '#16306e', 0.1, 2.54, 0, B); visor2.castShadow = false; visor.visible = false;
  const crate = box(0.95, 0.95, 0.95, '#ffffff', -1.02, 1.82, 0, B); crate.castShadow = true; box(0.98, 0.14, 0.98, '#1669ef', -1.02, 2.28, 0, B);
  if (logoUrl) new TextureLoader().load(logoUrl, (t) => { t.colorSpace = SRGBColorSpace; t.anisotropy = 4; const m = new MeshBasicMaterial({ map: t, transparent: true }); const g = new PlaneGeometry(0.9, 0.9); [[-1.505, 0, -Math.PI / 2], [-1.02, 0.485, 0], [-1.02, -0.485, Math.PI]].forEach(([x, z, r]) => { const q = new Mesh(g, m); q.position.set(x, 1.78, z); q.rotation.y = r; B.add(q); }); dirty = true; });
  const beam = halo(1.35, 1.2, 0, 2.6, '#ffe2a0', B);
  const rideLight = new PointLight('#ffd58a', 0, 12, 1.5); rideLight.position.set(2.2, 1.6, 0); B.add(rideLight);

  solid.build(scene, { cast: true, receive: true }); flat.build(scene, { receive: true }); lit.build(scene); round.build(scene, { cast: true }); leaf.items.length && leaf.build(scene); ball.build(scene, { cast: true });
  scene.traverse((o) => { if (o.isMesh && !o.isInstancedMesh && o.castShadow && !o.material.isMeshBasicMaterial) o.receiveShadow = false; });

  // ── moving with the page ──
  const day = { fog: new Color('#ffab86'), sky: new Color('#dfeaff'), gnd: new Color('#5b7fe0'), sun: new Color('#ffd2a0'), win: new Color('#ffe9bd') };
  const night = { fog: new Color('#0b1d57'), sky: new Color('#4f78e6'), gnd: new Color('#1a2c78'), sun: new Color('#6d8cff'), win: new Color('#ffd070') };
  const V = (x, y, z) => new Vector3(x, y, z);
  const shots = { town: [V(-34, 46, 66), V(0, 0, -4)], shop: [V(-26.6, 5, 26), V(-30.4, 2.9, 4)], home: [V(23.2, 5, -13), V(29.4, 2.9, -34)] };
  if (phone) { shots.town[0].set(-30, 64, 74); shots.shop[0].set(-27.5, 5.6, 28); shots.home[0].set(26.4, 6, -11); }
  const pos = V(0, 0, 0), look = V(0, 0, 0), a = V(0, 0, 0), b = V(0, 0, 0), q = V(0, 0, 0);
  let W = 1, Ht = 1, target = 0, now = 0, dirty = true, frame = 0, alive = true, visible = true, shadowT = -1, shown = false;

  function draw(time) {
    const p = now; const s = time / 1000;
    const t = ease(0.36, 0.86, p); const u = clamp(t, 0, 1);
    // scooter
    path.getPointAt(u, q); const tan = path.getTangentAt(u);
    const side = 1.1; const stop = (1 - ease(0, 0.04, u)) + ease(0.97, 1, u);
    bike.position.set(q.x - tan.z * side * (1 - stop) , 0.03, q.z + tan.x * side * (1 - stop)); bike.rotation.y = Math.atan2(-tan.z, tan.x);
    B.position.y = Math.sin(s * 9) * 0.012; wheels.forEach((w) => { w.rotation.z = -u * path.getLength() / 0.42; });
    const bend = path.getTangentAt(clamp(u + 0.012)); B.rotation.x = clamp((tan.x * bend.z - tan.z * bend.x) * 1.4, -0.32, 0.32);
    ahead.geometry.setDrawRange(Math.floor(u * N) * 6, Infinity);
    // light of the day
    const n = ease(0.3, 0.88, p);
    scene.fog.color.copy(day.fog).lerp(night.fog, n); sky.color.copy(day.sky).lerp(night.sky, n); sky.groundColor.copy(day.gnd).lerp(night.gnd, n); sky.intensity = mix(2.1, 1.25, n);
    sun.color.copy(day.sun).lerp(night.sun, n); sun.intensity = mix(2.6, 0.75, n); litMat.color.copy(day.win).lerp(night.win, n);
    halos.forEach((h) => { h.material.opacity = n * 0.85; h.visible = n > 0.03; }); porch.material.opacity = 0.12 + n * 0.36; porchLight.intensity = n * 15; kitchen.material.opacity = 0.16 + n * 0.3; beam.material.opacity = 0.25 + n * 0.6; rideLight.intensity = n * 20;
    doorway.material.color.set(n > 0.5 ? '#ffd58a' : '#ffcf7d');
    steam.forEach((c) => { const k = (s * 0.22 + c.userData.o) % 1; c.position.set(c.userData.x + Math.sin(k * 5 + c.userData.o * 9) * 0.22, 2.1 + k * 2.1, 1.75 + k * 0.4); c.scale.setScalar(0.5 + k * 1.3); c.material.opacity = Math.sin(k * Math.PI) * 0.34; });
    pin.position.y = 8.6 + Math.sin(s * 2) * 0.3; pin.rotation.y = s * 0.8; pin.scale.setScalar(mix(phone ? 2.4 : 2, 1, ease(0.05, 0.3, p)) * (1 - ease(0.72, 0.86, p)) + 0.0001);
    // camera
    const k1 = ease(0.04, 0.27, p), k2 = ease(0.36, 0.5, p), k3 = ease(0.76, 0.94, p);
    pos.copy(shots.town[0]); look.copy(shots.town[1]); if (!still) { pos.x += Math.sin(s * 0.12) * 3 * (1 - k1); }
    pos.lerp(shots.shop[0], k1); look.lerp(shots.shop[1], k1); pos.y += Math.sin(k1 * Math.PI) * 3;
    if (k2 > 0) {
      // like a drone, from one side and high enough to see over the roofs beside the road
      a.copy(bike.position); b.copy(bike.position); if (phone) a.add(q.set(-7, 25, 14.5)); else a.add(q.set(-7, 20.5, 13.5)); b.y = 1; b.x += 1; b.z -= 1;
      pos.lerp(a, k2); look.lerp(b, k2);
    }
    pos.lerp(shots.home[0], k3); look.lerp(shots.home[1], k3); if (!still) { pos.x += Math.sin(s * 0.3) * 0.35 * k3; }
    camera.position.copy(pos); camera.lookAt(look);
    // keep the subject clear of the words
    const sx = phone ? 0 : mix(mix(mix(0.13, 0.045, k1), 0.07, k2), 0.08, k3); const sy = phone ? mix(0.2, 0.19, k1) : mix(0.05, 0.02, k1);
    camera.setViewOffset(W, Ht, -W * sx, -Ht * sy, W, Ht);
    const moved = Math.abs(u - shadowT) > 0.0008; renderer.shadowMap.autoUpdate = false; if (moved || shadowT < 0) { renderer.shadowMap.needsUpdate = true; shadowT = u; }
    renderer.render(scene, camera);
    if (!shown) { shown = true; if (onReady) onReady(); }
    return n;
  }

  function loop(time) {
    if (!alive) return;
    frame = requestAnimationFrame(loop);
    if (!visible || document.hidden) return;
    const gap = target - now;
    if (still) { if (!dirty && gap === 0) return; now = target; dirty = false; draw(0); return; }
    now = Math.abs(gap) < 0.0002 ? target : now + gap * 0.12;
    draw(time);
  }
  return {
    start() { frame = requestAnimationFrame(loop); },
    setProgress(v) { target = clamp(v); },
    setVisible(v) { visible = v; },
    jump(v, time = 0) { now = target = clamp(v); draw(time); },
    resize(w, h) { W = w; Ht = h; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); dirty = true; },
    info: () => renderer.info.render,
    dispose() {
      alive = false; cancelAnimationFrame(frame);
      scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } });
      renderer.dispose();
    },
  };
}
