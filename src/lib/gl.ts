/* Small WebGL2 helpers shared by the hero, the work rails and the dot fields. */

export type GL = WebGL2RenderingContext;
export type Uniforms = Record<string, WebGLUniformLocation | null>;
export type Program = { id: WebGLProgram; u: Uniforms };

export function createGL(canvas: HTMLCanvasElement, alpha = false): GL | null {
  return canvas.getContext("webgl2", { alpha, antialias: true, premultipliedAlpha: true, powerPreference: "high-performance" });
}

export function createProgram(gl: GL, vert: string, frag: string): Program {
  const id = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]] as const) {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, `#version 300 es\nprecision highp float;\n${src}`);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(sh) ?? "shader error");
    gl.attachShader(id, sh);
  }
  gl.bindAttribLocation(id, 0, "p");
  gl.linkProgram(id);
  const u: Uniforms = {};
  const n = gl.getProgramParameter(id, gl.ACTIVE_UNIFORMS) as number;
  for (let i = 0; i < n; i++) {
    const name = gl.getActiveUniform(id, i)!.name;
    u[name] = gl.getUniformLocation(id, name);
  }
  return { id, u };
}

/** Unit grid (-0.5..0.5) as a triangle strip, `cols` segments wide. */
export function createStrip(gl: GL, cols: number) {
  const data: number[] = [];
  for (let i = 0; i <= cols; i++) data.push(i / cols - 0.5, -0.5, i / cols - 0.5, 0.5);
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);
  return { vao, count: data.length / 2 };
}

export function uploadTexture(gl: GL, src: TexImageSource, tex: WebGLTexture = gl.createTexture()) {
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const aniso = gl.getExtension("EXT_texture_filter_anisotropic");
  if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  return tex;
}

/** Decodes off the main thread, so uploading doesn't stall a frame on JPEG/WebP decoding. */
export async function loadBitmap(src: string): Promise<ImageBitmap> {
  const res = await fetch(src);
  if (!res.ok) throw new Error(`${src}: ${res.status}`);
  return createImageBitmap(await res.blob(), { premultiplyAlpha: "premultiply" });
}

/** Reads a CSS colour token (#rrggbb) as 0..1 rgb. */
export function cssRgb(name: string): [number, number, number] {
  const hex = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const n = parseInt(hex.slice(1), 16) || 0;
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

/* --------------------------------------------------------------------------
   DotLayer — a field of tiny square glyphs. Slow noise decides how full each
   cell is (speck, dot, hollow square, solid) through an ordered dither, and the
   pointer drags a drifting trail of colour through it.
   -------------------------------------------------------------------------- */
const FULL_VERT = `in vec2 p; out vec2 uv; void main(){ uv = p + .5; gl_Position = vec4(p * 2., 0., 1.); }`;

const TRAIL_FRAG = `
uniform sampler2D prev; uniform vec2 grid; uniform vec2 pt; uniform vec2 vel; uniform float dt; uniform float brush; uniform float on;
in vec2 uv; out vec4 o;
void main(){
  vec2 px = 1. / grid;
  vec4 c = texture(prev, uv);
  vec4 s = texture(prev, uv - c.xy * dt * px);
  // a little curl keeps the wake rolling instead of only fading
  float curl = texture(prev, uv + vec2(px.x, 0.)).y - texture(prev, uv - vec2(px.x, 0.)).y
             - texture(prev, uv + vec2(0., px.y)).x + texture(prev, uv - vec2(0., px.y)).x;
  s.xy += vec2(-s.y, s.x) * curl * dt * .35;
  s.xy *= exp(-1.6 * dt);
  s.z *= exp(-2. * dt);
  vec2 d = uv * grid - pt;
  float g = exp(-dot(d, d) / (brush * brush)) * on;
  s.xy += vel * g;
  s.z = min(1., s.z + g * min(1., length(vel) * .05));
  o = s;
}`;

const DOT_FRAG = `
uniform vec2 size; uniform vec2 origin; uniform float scale; uniform float pitch; uniform float t; uniform float dpr;
uniform vec3 ink; uniform vec3 glyph; uniform vec3 hot; uniform sampler2D trail; uniform float hasTrail;
in vec2 uv; out vec4 o;
float h(vec2 q){ q = fract(q * vec2(123.34, 456.21)); q += dot(q, q + 45.32); return fract(q.x * q.y); }
vec2 g2(vec2 i){ float a = h(i) * 6.2831853; return vec2(cos(a), sin(a)); }
float noise(vec2 q){
  vec2 i = floor(q), f = fract(q), w = f * f * f * (f * (f * 6. - 15.) + 10.);
  float a = dot(g2(i), f), b = dot(g2(i + vec2(1, 0)), f - vec2(1, 0)), c = dot(g2(i + vec2(0, 1)), f - vec2(0, 1)), d = dot(g2(i + vec2(1)), f - vec2(1));
  return mix(mix(a, b, w.x), mix(c, d, w.x), w.y) * 1.5;
}
float bayer2(vec2 a){ a = floor(a); return fract(a.x * .5 + a.y * a.y * .75); }
float bayer4(vec2 a){ return bayer2(.5 * a) * .25 + bayer2(a); }
void main(){
  vec2 screen = vec2(uv.x, 1. - uv.y) * size;
  vec2 q = origin + (screen - origin) / scale;
  vec2 cell = floor(q / pitch), c = (cell + .5) * pitch;
  float a = noise(c / 620. + vec2(-.02, .012) * t);
  float b = noise(c / 620. * 2.4 + a + vec2(.018 * t, 0.));
  float tone = clamp(.36 + .34 * a + .2 * b, 0., .84);
  float dye = 0.;
  if (hasTrail > .5) { vec2 tuv = c / size; dye = texture(trail, vec2(tuv.x, 1. - tuv.y)).z; }
  float level = clamp(floor(clamp(tone + dye * .9, 0., 1.) * 5. + (bayer4(cell) - .5) * .8), 0., 4.);
  vec2 d = abs(q - c) / pitch; float m = max(d.x, d.y), aa = .6 / (pitch * scale * dpr);
  float r = level < .5 ? .042 : level < 1.5 ? .083 : level < 2.5 ? .158 : level < 3.5 ? .158 : .1875;
  float k = 1. - smoothstep(r - aa, r + aa, m);
  if (level > 1.5 && level < 2.5) k *= smoothstep(.1 - aa, .1 + aa, m);
  o = vec4(mix(ink, mix(glyph, hot, smoothstep(.02, .35, dye)), k), 1.);
}`;

export class DotLayer {
  private dot: Program;
  private sim: Program | null = null;
  private quad: ReturnType<typeof createStrip>;
  private tex: WebGLTexture[] = [];
  private fbo: WebGLFramebuffer[] = [];
  private grid: [number, number] = [1, 1];
  private size: [number, number] = [1, 1];
  private pt = { x: 0, y: 0, px: 0, py: 0, live: false, energy: 0 };
  private ink = cssRgb("--ink");
  private glyph = cssRgb("--dot");
  private hot = cssRgb("--accent-glow");

  constructor(private gl: GL, interactive: boolean) {
    this.dot = createProgram(gl, FULL_VERT, DOT_FRAG);
    this.quad = createStrip(gl, 1);
    if (interactive && gl.getExtension("EXT_color_buffer_float")) this.sim = createProgram(gl, FULL_VERT, TRAIL_FRAG);
  }

  resize(w: number, h: number) {
    this.size = [w, h];
    const { gl } = this;
    if (!this.sim) return;
    this.grid = [Math.ceil(w / 6), Math.ceil(h / 6)];
    this.tex.forEach(t => gl.deleteTexture(t));
    this.fbo.forEach(f => gl.deleteFramebuffer(f));
    this.tex = []; this.fbo = [];
    for (let i = 0; i < 2; i++) {
      const t = gl.createTexture(), f = gl.createFramebuffer();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, this.grid[0], this.grid[1], 0, gl.RGBA, gl.HALF_FLOAT, null);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]] as const) gl.texParameteri(gl.TEXTURE_2D, k, v);
      gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      this.tex.push(t); this.fbo.push(f);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  /** Pointer position in the layer's own (unscaled) pixels. */
  point(x: number, y: number) {
    const p = this.pt;
    if (!p.live) { p.px = x; p.py = y; p.live = true; }
    p.x = x; p.y = y; p.energy = 1;
  }
  leave() { this.pt.live = false; }

  draw(t: number, dt: number, scale = 1, origin: [number, number] = [0, 0], dpr = 1) {
    const { gl } = this, [w, h] = this.size, p = this.pt;
    gl.disable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindVertexArray(this.quad.vao);
    // the simulation sleeps once the trail has faded
    const awake = this.sim !== null && p.energy > 0.004;
    if (this.sim && awake) {
      const vp = gl.getParameter(gl.VIEWPORT) as Int32Array;
      const u = this.sim.u;
      gl.useProgram(this.sim.id);
      gl.viewport(0, 0, this.grid[0], this.grid[1]);
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo[1]);
      gl.bindTexture(gl.TEXTURE_2D, this.tex[0]);
      gl.uniform1i(u.prev, 0);
      gl.uniform2f(u.grid, this.grid[0], this.grid[1]);
      gl.uniform2f(u.pt, p.x / 6, (h - p.y) / 6);
      gl.uniform2f(u.vel, (p.x - p.px) * 0.8, -(p.y - p.py) * 0.8);
      gl.uniform1f(u.dt, dt);
      gl.uniform1f(u.brush, 6);
      gl.uniform1f(u.on, p.live ? 1 : 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, this.quad.count);
      this.tex.reverse(); this.fbo.reverse();
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(vp[0], vp[1], vp[2], vp[3]);
      p.px = p.x; p.py = p.y;
      p.energy *= Math.exp(-1.2 * dt);
    }
    const u = this.dot.u;
    gl.useProgram(this.dot.id);
    gl.uniform2f(u.size, w, h);
    gl.uniform2f(u.origin, origin[0], origin[1]);
    gl.uniform1f(u.scale, scale);
    gl.uniform1f(u.pitch, Math.max(6, 3 / scale));
    gl.uniform1f(u.t, t);
    gl.uniform1f(u.dpr, dpr);
    gl.uniform3fv(u.ink, this.ink);
    gl.uniform3fv(u.glyph, this.glyph);
    gl.uniform3fv(u.hot, this.hot);
    gl.uniform1f(u.hasTrail, awake ? 1 : 0);
    if (awake) gl.bindTexture(gl.TEXTURE_2D, this.tex[0]);
    gl.uniform1i(u.trail, 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, this.quad.count);
  }
}
