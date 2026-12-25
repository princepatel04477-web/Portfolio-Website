import { createGL, createProgram, createStrip, DotLayer, loadBitmap, uploadTexture, type GL, type Program } from "./gl";
import { clamp } from "./utils";

/* --------------------------------------------------------------------------
   HeroScene — everything on the room's back wall, in one canvas:
   the dot field, the turning word column and the ribbon of cards that winds
   around it (far half behind the words, near half in front).
   -------------------------------------------------------------------------- */

const WORD_VERT = `
in vec2 p; uniform vec2 size; uniform vec4 box; uniform vec4 src; uniform vec3 view; out vec2 uv;
void main(){
  uv = src.xy + (p + .5) * src.zw;
  vec2 q = box.xy + p * box.zw;
  q = view.xy + (q - view.xy) * view.z;
  gl_Position = vec4(q.x / size.x * 2. - 1., 1. - q.y / size.y * 2., 0., 1.);
}`;
const WORD_FRAG = `uniform sampler2D map; uniform float shade; in vec2 uv; out vec4 o; void main(){ o = texture(map, uv) * vec4(vec3(shade), 1.); }`;

// a flat card wrapped onto a unit cylinder, tilted along the ribbon's slope
const CARD_VERT = `
in vec2 p; uniform vec2 size; uniform vec2 centre; uniform float focal; uniform float cam; uniform vec2 at; uniform float slope; uniform vec2 card;
out vec2 uv; out float z;
void main(){
  uv = p + .5;
  float s = sin(slope), c = cos(slope), u = p.x * card.x, v = p.y * card.y;
  float a = at.x + u * c - v * s, y = at.y + u * s + v * c;
  z = cos(a);
  float d = cam - z;
  vec2 q = vec2(sin(a), -y) * focal + centre * d;
  gl_Position = vec4(q.x * 2. / size.x - d, d - q.y * 2. / size.y, (d - 1.7) * .8 * d / 1.7, d);
}`;
const CARD_FRAG = `
uniform sampler2D map; uniform float side; uniform vec2 card; in vec2 uv; in float z; out vec4 o;
void main(){
  if (z * side < 0.) discard;
  vec2 q = (abs(uv - .5) - .5) * card + .017;
  float r = length(max(q, 0.)) - .017;
  if (r > 0.) discard;
  vec2 st = vec2(gl_FrontFacing ? 1. - uv.x : uv.x, 1. - uv.y);
  o = vec4(texture(map, st).rgb * mix(.82, 1., smoothstep(-1., .1, z)), 1.);
}`;

/** Height of the ribbon (in radii) against its angle around the column, in degrees. */
const PATH: readonly [number, number][] = [
  [-330, 0.8], [-285, 0.8], [-240, 0.805], [-195, 0.735], [-150, 0.6], [-105, 0.43], [-60, 0.26], [-15, 0.07],
  [30, -0.14], [75, -0.31], [120, -0.47], [165, -0.56], [210, -0.665], [255, -0.735], [300, -0.74],
];
const RAD = Math.PI / 180;

function pathAt(deg: number): [number, number] {
  const n = PATH.length - 1, i = clamp(Math.floor((deg + 330) / 45), 0, n - 1), t = clamp((deg - PATH[i][0]) / 45);
  const tangent = (k: number) => (PATH[Math.min(n, k + 1)][1] - PATH[Math.max(0, k - 1)][1]) / (Math.min(n, k + 1) - Math.max(0, k - 1));
  const y0 = PATH[i][1], y1 = PATH[i + 1][1], m0 = tangent(i), m1 = tangent(i + 1), t2 = t * t, t3 = t2 * t;
  const y = (2 * t3 - 3 * t2 + 1) * y0 + (t3 - 2 * t2 + t) * m0 + (3 * t2 - 2 * t3) * y1 + (t3 - t2) * m1;
  const dy = (6 * t2 - 6 * t) * y0 + (3 * t2 - 4 * t + 1) * m0 + (6 * t - 6 * t2) * y1 + (3 * t2 - 2 * t) * m1;
  return [y, dy / (45 * RAD)];
}

type Word = { v: number; u: number; w: number };
export type HeroState = { t: number; dt: number; scale: number; origin: [number, number]; ring: number; mx: number; my: number };

const CAP = 32, PITCH = 36.55, ASPECT = 1.431, CAM = 1.745;

export class HeroScene {
  readonly gl: GL;
  readonly dots: DotLayer;
  private word: Program;
  private card: Program;
  private quad: ReturnType<typeof createStrip>;
  private strip: ReturnType<typeof createStrip>;
  private atlas: WebGLTexture | null = null;
  private rows: Word[] = [];
  private cards: (WebGLTexture | null)[];
  private rowUv = 0;
  private W = 1; private H = 1; private dpr = 1; private navH = 74;

  constructor(private canvas: HTMLCanvasElement, private words: readonly string[], private images: readonly string[], interactive: boolean) {
    const gl = createGL(canvas);
    if (!gl) throw new Error("WebGL2 unavailable");
    this.gl = gl;
    this.dots = new DotLayer(gl, interactive);
    this.word = createProgram(gl, WORD_VERT, WORD_FRAG);
    this.card = createProgram(gl, CARD_VERT, CARD_FRAG);
    this.quad = createStrip(gl, 1);
    this.strip = createStrip(gl, 28);
    this.cards = images.map(() => null);
  }

  /** Loads card art one at a time so uploads never pile up in one frame. */
  async load(alive: () => boolean) {
    for (let i = 0; i < this.images.length; i++) {
      const bmp = await loadBitmap(this.images[i]);
      if (!alive()) return;
      this.cards[i] = uploadTexture(this.gl, bmp);
      bmp.close();
    }
  }

  resize(W: number, H: number, dpr: number, navH: number) {
    this.W = W; this.H = H; this.dpr = dpr; this.navH = navH;
    this.canvas.width = Math.round(W * dpr);
    this.canvas.height = Math.round(H * dpr);
    this.dots.resize(W, H);
    this.drawAtlas();
  }

  private get unit() { return Math.min(this.W, this.H - this.navH) / 720; }

  private drawAtlas() {
    const k = this.unit * this.dpr, rowH = Math.ceil(PITCH * k) + 4;
    const cv = document.createElement("canvas"), ctx = cv.getContext("2d");
    if (!ctx) return;
    const font = (w: string) => /^\d+$/.test(w) ? `${(CAP * k) / 0.662}px "Times New Roman", Times, serif` : `bold ${(CAP * k) / 0.716}px Arial, Helvetica, sans-serif`;
    const widths = this.words.map(w => { ctx.font = font(w); return ctx.measureText(w.toUpperCase()).width; });
    cv.width = Math.ceil(Math.max(...widths)) + 8;
    cv.height = rowH * this.words.length;
    ctx.fillStyle = "#fff";
    ctx.textBaseline = "alphabetic";
    this.words.forEach((w, i) => { ctx.font = font(w); ctx.fillText(w.toUpperCase(), 4, i * rowH + 2 + CAP * k); });
    this.rows = widths.map((w, i) => ({ v: (i * rowH) / cv.height, u: (w + 8) / cv.width, w: (w + 8) / this.dpr }));
    this.rowUv = rowH / cv.height;
    this.atlas = uploadTexture(this.gl, cv, this.atlas ?? undefined);
  }

  /** Quarter turns a row has made: a long eased swing out, then a quick return, once a second each. */
  private static turn(row: number, t: number) {
    const D = 24 + row * 0.73, N = (t * 30) % 60;
    if (N < D) { const k = N / D; return 0.3 * k + 0.7 * k ** 3.5; }
    return (2 - ((60 - N) / (60 - D)) ** 3) % 1;
  }

  private drawWords(s: HeroState) {
    if (!this.atlas) return;
    const { gl, W, H, unit, dpr } = this, u = this.word.u;
    gl.useProgram(this.word.id);
    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.bindVertexArray(this.quad.vao);
    gl.bindTexture(gl.TEXTURE_2D, this.atlas);
    gl.uniform1i(u.map, 0);
    gl.uniform2f(u.size, W, H);
    gl.uniform3f(u.view, s.origin[0], s.origin[1], s.scale);
    const total = (this.words.length - 1) * PITCH + CAP, top = this.navH + (H - this.navH) / 2 - (total * unit) / 2 - 27 * unit;
    const rowPx = Math.ceil(PITCH * unit * dpr) + 4;
    this.rows.forEach((r, i) => {
      const th = HeroScene.turn(i, s.t) * (Math.PI / 2), sin = Math.sin(th), cos = Math.cos(th), rad = Math.max(21 * unit, r.w / 2);
      const y = top + i * PITCH * unit - 2 / dpr + rowPx / dpr / 2;
      gl.uniform4f(u.src, 0, r.v, r.u, this.rowUv);
      for (const [x, squash] of [[-rad * sin, cos], [rad * cos, sin]]) {
        if (squash < 0.012) continue;
        gl.uniform1f(u.shade, 0.55 + 0.45 * Math.min(1, squash * 2.2));
        gl.uniform4f(u.box, W / 2 + x, y, r.w * squash, rowPx / dpr);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, this.quad.count);
      }
    });
  }

  private drawRing(s: HeroState, side: 1 | -1) {
    const { gl, W, H } = this, u = this.card.u, n = this.cards.length, tall = W / H <= 0.84;
    const step = tall ? 43 : (29.4 * 8) / Math.max(8, n), arc = (tall ? 41.6 : 28.2) * RAD;
    const focal = tall ? Math.max(0.51 * W / 0.699, 0.82 * (H - this.navH) / 1.6814) : Math.max(0.45 * W / 0.699, (H - this.navH) / 1.6814);
    const lead = 300 + (-640 - (n - 1) * step) * s.ring;
    gl.useProgram(this.card.id);
    gl.enable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.bindVertexArray(this.strip.vao);
    gl.uniform1i(u.map, 0);
    gl.uniform2f(u.size, W, H);
    gl.uniform2f(u.centre, W / 2, this.navH + (H - this.navH) / 2 + s.my * 0.1 * H * 0.5);
    gl.uniform1f(u.focal, focal);
    gl.uniform1f(u.cam, CAM);
    gl.uniform1f(u.side, side);
    gl.uniform2f(u.card, arc, arc / ASPECT);
    for (let i = 0; i < n; i++) {
      const tex = this.cards[i], deg = lead + i * step;
      if (!tex || deg > 318 || deg < -345) continue;
      const [y, slope] = pathAt(deg);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.uniform2f(u.at, deg * RAD + s.mx * 0.1, y);
      gl.uniform1f(u.slope, Math.atan(slope));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, this.strip.count);
    }
  }

  draw(s: HeroState) {
    const { gl } = this;
    if (gl.isContextLost()) return;
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    this.dots.draw(s.t, s.dt, s.scale, s.origin, this.dpr);
    const ring = s.ring > 0 && s.ring < 1;
    if (ring) this.drawRing(s, -1);
    this.drawWords(s);
    if (ring) this.drawRing(s, 1);
  }
}
