import { createGL, createProgram, createStrip, cssRgb, DotLayer, loadBitmap, uploadTexture, type GL, type Program } from "./gl";
import { clamp } from "./utils";

/* --------------------------------------------------------------------------
   RailScene — the project tiles beside (or, on phones, below) the main frame.
   Tiles sit on the inside of a drum: the row in front of you is flat, rows
   further along the curve lean in, grow, blur and dim.
   -------------------------------------------------------------------------- */
const VERT = `
in vec2 p; uniform vec2 size; uniform vec2 tile; uniform vec2 axis; uniform float offset; uniform float radius; uniform float flat_; uniform float grow;
out vec2 uv; out float edge;
void main(){
  bool h = flat_ > .5;
  float along = p.x * (h ? tile.x : tile.y) * grow, across = p.y * (h ? tile.y : tile.x) * grow;
  uv = h ? vec2(p.x, p.y) + .5 : vec2(p.y, p.x) + .5;
  float a = clamp((offset + along) / radius, -1.45, 1.45), f = 1.15 / (.15 + cos(a));
  float s = radius * sin(a) * f, c = across * f;
  vec2 q = axis + (h ? vec2(s, c) : vec2(c, s));
  edge = a / .8;
  gl_Position = vec4((q / size * 2. - 1.) * vec2(1., -1.), 0., 1.) / f;
  gl_Position.w = 1. / f;
}`;
const FRAG = `
uniform sampler2D map; uniform vec2 crop; uniform vec2 tile; uniform vec3 accent; uniform vec3 paper; uniform float active_; uniform float lift; uniform float alpha;
in vec2 uv; in float edge; out vec4 o;
void main(){
  float e = abs(edge), b = smoothstep(.45, 1., e);
  vec2 st = (uv - .5) * crop + vec2(.5, crop.y * .5), r = vec2(.007, .014) * b;
  vec3 c = texture(map, st, b * 2.6).rgb;
  if (b > .01) c = (c * 2. + texture(map, st + r, b * 2.6).rgb + texture(map, st - r, b * 2.6).rgb + texture(map, st + vec2(r.x, -r.y), b * 2.6).rgb + texture(map, st - vec2(r.x, -r.y), b * 2.6).rgb) / 6.;
  c = mix(mix(vec3(dot(c, vec3(.3, .59, .11))), c, .84) * .87, c, max(active_, lift));
  vec2 px = uv * tile; float d = min(min(px.x, tile.x - px.x), min(px.y, tile.y - px.y)), w = mix(1., 2., active_);
  c = mix(c, mix(mix(c, paper, .22), accent, active_), 1. - smoothstep(w - .5, w + .5, d));
  c *= 1. - .45 * smoothstep(.3, 1.05, e);
  float k = alpha * (1. - smoothstep(1.1, 1.3, e));
  o = vec4(c * k, k);
}`;
const SHADE = `
uniform float alpha; in vec2 uv; in float edge; out vec4 o;
void main(){ vec2 q = abs(uv - .5) * 2.; float a = (1. - smoothstep(.45, 1., q.x)) * (1. - smoothstep(.45, 1., q.y)); o = vec4(0., 0., 0., a * .55 * alpha * (1. - smoothstep(.4, 1., abs(edge)))); }`;

export type RailLayout = { horizontal: boolean; tile: [number, number]; pitch: number; radius: number; axes: [number, number][] };

export class RailScene {
  readonly dots: DotLayer;
  private gl: GL;
  private prog: Program;
  private shade: Program;
  private strip: ReturnType<typeof createStrip>;
  private maps: ({ tex: WebGLTexture; crop: [number, number]; born: number } | null)[];
  private hover: number[];
  private accent = cssRgb("--accent-hi");
  private paper = cssRgb("--paper");
  private W = 1; private H = 1; private dpr = 1;
  private layout: RailLayout = { horizontal: false, tile: [220, 138], pitch: 165, radius: 413, axes: [] };

  constructor(private canvas: HTMLCanvasElement, private images: readonly string[], interactive: boolean) {
    const gl = createGL(canvas);
    if (!gl) throw new Error("WebGL2 unavailable");
    this.gl = gl;
    this.dots = new DotLayer(gl, interactive);
    this.prog = createProgram(gl, VERT, FRAG);
    this.shade = createProgram(gl, VERT, SHADE);
    this.strip = createStrip(gl, 24);
    this.maps = images.map(() => null);
    this.hover = images.map(() => 0);
  }

  async load(alive: () => boolean) {
    for (let i = 0; i < this.images.length; i++) {
      const bmp = await loadBitmap(this.images[i]);
      if (!alive()) return;
      const k = bmp.width / bmp.height / 1.6;
      this.maps[i] = { tex: uploadTexture(this.gl, bmp), crop: k > 1 ? [1 / k, 1] : [1, k], born: performance.now() };
      bmp.close();
    }
  }

  resize(W: number, H: number, dpr: number, layout: RailLayout) {
    this.W = W; this.H = H; this.dpr = dpr; this.layout = layout;
    this.canvas.width = Math.round(W * dpr);
    this.canvas.height = Math.round(H * dpr);
    this.dots.resize(W, H);
  }

  /** Index of the tile under a point, or -1. */
  hit(x: number, y: number, at: number) {
    const L = this.layout;
    for (const [ax, ay] of L.axes) {
      for (let i = 0; i < this.images.length; i++) {
        const a = ((i - at) * L.pitch) / L.radius;
        if (Math.abs(a) > 1) continue;
        const f = 1.15 / (0.15 + Math.cos(a)), s = L.radius * Math.sin(a) * f;
        const dx = Math.abs(x - ax - (L.horizontal ? s : 0)), dy = Math.abs(y - ay - (L.horizontal ? 0 : s));
        if (dx < (L.tile[0] / 2) * f && dy < (L.tile[1] / 2) * f) return i;
      }
    }
    return -1;
  }

  draw(t: number, dt: number, at: number, active: number, hot: number) {
    const { gl, layout: L, W, H } = this, n = this.images.length;
    if (gl.isContextLost()) return;
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    this.dots.draw(t, dt, 1, [0, 0], this.dpr);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.bindVertexArray(this.strip.vao);
    for (let i = 0; i < n; i++) this.hover[i] += ((i === hot ? 1 : 0) - this.hover[i]) * (1 - Math.exp(-dt * 10));
    for (const pass of [this.shade, this.prog]) {
      const u = pass.u;
      gl.useProgram(pass.id);
      gl.uniform2f(u.size, W, H);
      gl.uniform2f(u.tile, L.tile[0], L.tile[1]);
      gl.uniform1f(u.radius, L.radius);
      gl.uniform1f(u.flat_, L.horizontal ? 1 : 0);
      if (pass === this.prog) { gl.uniform1i(u.map, 0); gl.uniform3fv(u.accent, this.accent); gl.uniform3fv(u.paper, this.paper); }
      for (let i = 0; i < n; i++) {
        const m = this.maps[i], offset = (i - at) * L.pitch;
        if (!m || Math.abs(offset / L.radius) > 1.3) continue;
        gl.uniform1f(u.offset, offset);
        gl.uniform1f(u.alpha, clamp((performance.now() - m.born) / 500));
        gl.uniform1f(u.grow, pass === this.shade ? 1.38 : 1 + this.hover[i] * 0.04);
        if (pass === this.prog) {
          gl.bindTexture(gl.TEXTURE_2D, m.tex);
          gl.uniform2f(u.crop, m.crop[0], m.crop[1]);
          gl.uniform1f(u.active_, i === active ? 1 : 0);
          gl.uniform1f(u.lift, this.hover[i]);
        }
        for (const [x, y] of L.axes) { gl.uniform2f(u.axis, x, y); gl.drawArrays(gl.TRIANGLE_STRIP, 0, this.strip.count); }
      }
    }
  }
}
