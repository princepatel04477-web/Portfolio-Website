import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { clamp, seeded } from "./utils";

/* --------------------------------------------------------------------------
   RocketScene — the launch vehicle, modelled in code.
   open 1→0 folds the landing legs, ignition lights the engine, lift flies it out.
   -------------------------------------------------------------------------- */
export type RocketState = { open: number; ignition: number; lift: number };

const PROFILE: [number, number][] = [
  [0, 2.36], [0.07, 2.32], [0.2, 2.14], [0.34, 1.88], [0.46, 1.58], [0.55, 1.26], [0.62, 0.86], [0.655, 0.42], [0.65, 0], [0.6, -0.42], [0.52, -0.78], [0.43, -1.02],
];

type Surface = OffscreenCanvas & HTMLCanvasElement;
/** A 2D canvas that also works inside a worker */
function surface(w: number, h: number) {
  if (typeof document === "undefined") return new OffscreenCanvas(w, h) as Surface;
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  return c as Surface;
}

/** Painted panels: seams, rivets, hatches and scuffs. */
function hullTexture() {
  const c = surface(2048, 1024);
  const x = c.getContext("2d")!, r = seeded(21);
  x.fillStyle = "#eceae4"; x.fillRect(0, 0, 2048, 1024);
  for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(60,56,50,${r() * 0.05})`; x.fillRect(r() * 2048, r() * 1024, 4 + r() * 90, 1 + r() * 3); }
  x.strokeStyle = "#26241f"; x.lineWidth = 3;
  const rows = [150, 330, 560, 770, 900];
  rows.forEach(y => { x.beginPath(); x.moveTo(0, y); x.lineTo(2048, y); x.stroke(); x.fillStyle = "#4a4740"; for (let i = 0; i < 64; i++) { x.beginPath(); x.arc(i * 32 + 16, y + 13, 2.6, 0, 7); x.fill(); } });
  rows.forEach((y, k) => { const h = (rows[k + 1] ?? 1024) - y; for (let i = 0; i < 8; i++) { const px = i * 256 + (k % 2) * 128; x.beginPath(); x.moveTo(px, y); x.lineTo(px, y + h); x.stroke(); } });
  for (let i = 0; i < 12; i++) { const px = r() * 2000, py = 180 + r() * 640, w = 26 + r() * 40; x.fillStyle = i % 3 ? "#1b1a17" : ROCKET_RED; x.fillRect(px, py, w, w * (0.4 + r() * 0.8)); }
  x.fillStyle = ROCKET_RED; x.fillRect(0, 842, 2048, 34);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8;
  return t;
}
const ROCKET_RED = "#74090e";

function flameMesh(radius: number, length: number, stops: [number, string][]) {
  const c = surface(4, 256);
  const x = c.getContext("2d")!, g = x.createLinearGradient(0, 0, 0, 256);
  stops.forEach(([o, col]) => g.addColorStop(o, col));
  x.fillStyle = g; x.fillRect(0, 0, 4, 256);
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace;
  const pts = Array.from({ length: 20 }, (_, i) => { const t = i / 19; return new THREE.Vector2(radius * (1 + Math.sin(t * Math.PI) * 0.35) * (1 - t ** 1.7) + 0.002, -t * length); });
  const m = new THREE.Mesh(new THREE.LatheGeometry(pts, 32), new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false }));
  return m;
}

export class RocketScene {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(24, 1, 0.1, 60);
  private rig = new THREE.Group();
  private ship = new THREE.Group();
  private legs: THREE.Group[] = [];
  private flames: THREE.Mesh[] = [];
  private glow = new THREE.PointLight(0xff8a3c, 0, 6);

  constructor(canvas: HTMLCanvasElement | OffscreenCanvas, dpr: number) {
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
    r.setPixelRatio(Math.min(dpr, 2));
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.05;
    const pm = new THREE.PMREMGenerator(r);
    this.scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.62;
    pm.dispose();
    const key = new THREE.DirectionalLight(0xffffff, 2.6); key.position.set(-3, 4, 5);
    const rim = new THREE.DirectionalLight(0xffe2d0, 1.1); rim.position.set(5, 1, -2);
    this.scene.add(key, rim, this.rig);
    this.rig.add(this.ship);
    this.build();
  }

  private build() {
    const white = new THREE.MeshStandardMaterial({ color: 0xeceae4, roughness: 0.42, metalness: 0.12 });
    const hull = new THREE.MeshStandardMaterial({ map: hullTexture(), roughness: 0.4, metalness: 0.15 });
    const red = new THREE.MeshStandardMaterial({ color: ROCKET_RED, roughness: 0.36, metalness: 0.1 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x1c1b19, roughness: 0.5, metalness: 0.6 });
    const steel = new THREE.MeshStandardMaterial({ color: 0x8d8b86, roughness: 0.28, metalness: 0.95 });
    const glass = new THREE.MeshPhysicalMaterial({ color: 0x0c1016, roughness: 0.06, metalness: 0.2, clearcoat: 1 });
    const add = (g: THREE.BufferGeometry, m: THREE.Material, p: [number, number, number] = [0, 0, 0], to: THREE.Object3D = this.ship) => { const o = new THREE.Mesh(g, m); o.position.set(...p); to.add(o); return o; };

    const curve = new THREE.SplineCurve(PROFILE.map(([x, y]) => new THREE.Vector2(x, y))), pts = curve.getPoints(90).map(p => new THREE.Vector2(Math.max(0, p.x), p.y)).reverse(); // bottom to top, so faces point outwards
    const cut = 1.62;
    add(new THREE.LatheGeometry(pts.filter(p => p.y >= cut), 72), red);
    add(new THREE.LatheGeometry(pts.filter(p => p.y <= cut + 0.03), 72), hull);
    const ring = (y: number, r: number, w: number, m: THREE.Material) => { const t = add(new THREE.TorusGeometry(r, w, 12, 72), m, [0, y, 0]); t.rotation.x = Math.PI / 2; };
    ring(cut, 0.452, 0.022, dark); ring(0.62, 0.644, 0.012, dark); ring(-0.42, 0.602, 0.018, dark); ring(-1.0, 0.44, 0.045, dark);

    // portholes
    for (const [ang, y, s] of [[0.42, 1.02, 1], [0.42 + Math.PI, 1.02, 1], [-0.75, 0.28, 0.42]] as const) {
      const g = new THREE.Group(), rad = y > 0.6 ? 0.585 : 0.652;
      g.position.set(Math.sin(ang) * rad, y, Math.cos(ang) * rad);
      g.rotation.set(y > 0.6 ? -0.2 : 0, ang, 0, "YXZ");
      this.ship.add(g);
      const collar = add(new THREE.CylinderGeometry(0.225 * s, 0.245 * s, 0.1, 48), dark, [0, 0, 0], g); collar.rotation.x = Math.PI / 2;
      add(new THREE.TorusGeometry(0.2 * s, 0.034 * s, 14, 48), red, [0, 0, 0.05], g);
      add(new THREE.TorusGeometry(0.155 * s, 0.018 * s, 12, 48), steel, [0, 0, 0.06], g);
      const eye = add(new THREE.SphereGeometry(0.15 * s, 32, 20), glass, [0, 0, 0.03], g); eye.scale.z = 0.45;
      for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; add(new THREE.SphereGeometry(0.012 * s, 8, 8), steel, [Math.cos(a) * 0.235 * s, Math.sin(a) * 0.235 * s, 0.05], g); }
    }
    // service boxes and a pipe run
    for (let i = 0; i < 5; i++) { const a = 1.2 + i * 1.13, y = -0.12 - (i % 2) * 0.22, b = add(new THREE.BoxGeometry(0.13, 0.2, 0.07), i % 2 ? dark : white, [Math.sin(a) * 0.645, y, Math.cos(a) * 0.645]); b.rotation.y = a; }
    // engine
    const bell = [[0.2, 0], [0.24, -0.08], [0.23, -0.16], [0.3, -0.34], [0.37, -0.46], [0.35, -0.47], [0.2, -0.16]].map(([x, y]) => new THREE.Vector2(x, y));
    add(new THREE.LatheGeometry(bell, 48), dark, [0, -1.02, 0]).material = new THREE.MeshStandardMaterial({ color: 0x2a2826, roughness: 0.35, metalness: 0.85, side: THREE.DoubleSide });
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; add(new THREE.CylinderGeometry(0.03, 0.03, 0.34, 10), i % 2 ? steel : red, [Math.sin(a) * 0.31, -1.12, Math.cos(a) * 0.31]); }

    // landing legs
    const shape = new THREE.Shape();
    shape.moveTo(-0.13, 0.04); shape.quadraticCurveTo(-0.19, -0.1, -0.19, -0.3); shape.lineTo(-0.145, -0.92); shape.quadraticCurveTo(-0.13, -1.06, 0, -1.08); shape.quadraticCurveTo(0.13, -1.06, 0.145, -0.92); shape.lineTo(0.19, -0.3); shape.quadraticCurveTo(0.19, -0.1, 0.13, 0.04); shape.closePath();
    const slab = (scale: number, depth: number) => { const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: 0.022, bevelSize: 0.022, bevelSegments: 4, curveSegments: 14 }); g.translate(0, 0.52, -depth / 2); g.scale(scale, scale, 1); g.translate(0, -0.52, 0); return g; };
    for (let i = 0; i < 4; i++) {
      const arm = new THREE.Group(), leg = new THREE.Group();
      arm.rotation.y = Math.PI / 4 + (i * Math.PI) / 2 + 0.32;
      leg.position.set(0, -0.5, 0.6);
      arm.add(leg); this.ship.add(arm); this.legs.push(leg);
      add(slab(1, 0.1), white, [0, 0, 0.05], leg);
      add(slab(0.86, 0.06), dark, [0, 0, 0.105], leg);
      add(slab(0.74, 0.06), white, [0, 0, 0.125], leg);
      add(new THREE.BoxGeometry(0.05, 0.5, 0.05), red, [0, -0.45, 0.17], leg);
      for (const y of [-0.12, -0.78]) add(new THREE.CylinderGeometry(0.038, 0.038, 0.04, 20), dark, [0, y, 0.17], leg).rotation.x = Math.PI / 2;
      add(new THREE.BoxGeometry(0.3, 0.09, 0.2), dark, [0, -1.1, 0.05], leg);
      add(new THREE.CylinderGeometry(0.07, 0.07, 0.34, 20), steel, [0, 0, 0], leg).rotation.z = Math.PI / 2;
      add(new THREE.CylinderGeometry(0.028, 0.028, 0.72, 12), steel, [0, -0.42, -0.1], leg).rotation.x = 0.18;
    }

    this.flames = [
      flameMesh(0.33, 2.7, [[0, "rgba(255,240,205,.95)"], [0.18, "rgba(255,176,64,.95)"], [0.5, "rgba(240,96,28,.75)"], [1, "rgba(200,40,20,0)"]]),
      flameMesh(0.18, 1.5, [[0, "#ffffff"], [0.4, "rgba(255,238,170,.95)"], [1, "rgba(255,190,80,0)"]]),
    ];
    this.flames.forEach((f, i) => { f.position.y = -1.4; f.renderOrder = 2 + i; f.visible = false; this.ship.add(f); });
    this.glow.position.set(0, -2, 0.4);
    this.ship.add(this.glow);
  }

  /** Compiles every material up front, flames included, so nothing hitches mid-launch. */
  async warm() {
    this.flames.forEach(f => { f.visible = true; });
    await this.renderer.compileAsync(this.scene, this.camera);
    this.render({ open: 1, ignition: 1, lift: 0 }, 0, true);
    this.render({ open: 1, ignition: 0, lift: 0 }, 0, true);
  }

  resize(w: number, h: number) {
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.position.set(0, 0.1, 21);
    this.camera.updateProjectionMatrix();
    // sized by the narrower side so the open legs always fit
    const view = 2 * 21 * Math.tan((12 * Math.PI) / 180), width = view * (w / h);
    this.rig.scale.setScalar(Math.min((view * 0.47) / 3.9, (width * 0.72) / 2.5));
  }

  render(s: RocketState, t: number, still = false) {
    const lift = clamp(s.lift), shake = still ? 0 : s.ignition * (1 - lift) * 0.012;
    this.ship.rotation.y = -0.18 + (still ? 0 : Math.sin(t * 0.5) * 0.16) + (1 - s.open) * 0.5;
    this.ship.rotation.z = still ? 0 : Math.sin(t * 0.7) * 0.012;
    this.ship.position.set((Math.random() - 0.5) * shake, (still ? 0 : Math.sin(t * 1.1) * 0.03 * (1 - s.ignition)) + (Math.random() - 0.5) * shake + 12 * lift ** 2.1, 0);
    this.ship.scale.setScalar(1 + (1 - s.open) * 0.09);
    this.legs.forEach((l, i) => { const k = clamp(s.open * 1.3 - i * 0.1); l.rotation.x = -0.12 - (k * k * (3 - 2 * k)) * 0.62; });
    this.flames.forEach((f, i) => {
      f.visible = s.ignition > 0.01;
      const k = still ? 1 : 0.88 + 0.12 * Math.sin(t * (41 + i * 13)) + 0.06 * Math.sin(t * 97);
      f.scale.set(s.ignition * (0.75 + 0.25 * k), s.ignition * k * (0.55 + 0.75 * lift + 0.2), s.ignition * (0.75 + 0.25 * k));
    });
    this.glow.intensity = s.ignition * 14;
    this.renderer.render(this.scene, this.camera);
  }

  dispose() { this.renderer.dispose(); }
}
