// Paints the films of one project on its canvas, with the graphics card. Whoever uses it says which picture goes where at each moment of the story.
import { Film, openLine, type Key } from "./films";
export type { Key };

const VERTEX = `attribute vec2 p; uniform vec4 box; varying vec2 v; void main() { v = p; gl_Position = vec4(box.xy + p * box.zw, 0., 1.); }`;
// the left half of the film is the picture over black, the right one its transparency. \`soft\` fades the top of a picture, \`menu\` the top of the screen
const FRAGMENT = `precision highp float; varying vec2 v; uniform sampler2D t; uniform vec3 half_, soft; uniform float alpha, menu, high;
void main() {
  vec4 c = texture2D(t, v);
  if (half_.x > 0.) {
    float x = clamp(v.x * half_.x, half_.z, half_.x - half_.z), a = clamp((texture2D(t, vec2(half_.y + x, v.y)).g - .012) * 1.025, 0., 1.);
    c = vec4(min(texture2D(t, vec2(x, v.y)).rgb, a), a);
  }
  float y = (high - gl_FragCoord.y) / max(menu, 1.), out_ = y > 1. ? 0. : y > .55 ? mix(.7, 0., (y - .55) / .45) : mix(.85, .7, y / .55);
  gl_FragColor = c * alpha * mix(1., smoothstep(soft.x, soft.y, v.y), soft.z) * (1. - out_ * step(1., menu));
}`;

export type Place = {
  /** where in the original scene this film was cut from: x, y, width, height */
  box: [number, number, number, number];
  /** screen px per scene px */
  scale: number;
  /** scene point that lands on the screen point */
  from: [number, number];
  to: [number, number];
  alpha?: number;
  /** the picture vanishes between these two heights of the scene, and how much of that is on (0 to 1) */
  soft?: [number, number, number];
};

/** Where the product rests on an upright screen: its scale, and the y of its top. */
export type Spot = { s: number; y: number };

export class Player {
  w = 0; h = 0;
  spot: Spot | null = null;
  /** the middle of the space that the name leaves for the product */
  gap: number | null = null;
  private films = new Map<Key, Film>();
  private drawn = new Set<Film>();
  private gl: WebGLRenderingContext | null;
  private at: Record<string, WebGLUniformLocation | null> = {};
  private raf = 0; private dpr = 1; private top = 0;
  private paint: () => void = () => {};
  constructor(private canvas: HTMLCanvasElement, ids: Key[]) {
    this.gl = canvas.getContext("webgl", { alpha: true, antialias: false, depth: false });
    const set = Math.min(innerWidth, innerHeight) < 600 ? "m" : "d";
    for (const id of ids) this.films.set(id, new Film(id, set, () => this.redraw()));
    canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); for (const f of this.films.values()) f.lost(); });
    canvas.addEventListener("webglcontextrestored", () => { this.setup(); this.redraw(); });
    this.setup(); this.resize();
  }
  private setup() {
    const { gl } = this; if (!gl) return;
    const program = gl.createProgram();
    for (const [kind, text] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) { const s = gl.createShader(kind)!; gl.shaderSource(s, text); gl.compileShader(s); gl.attachShader(program, s); }
    gl.linkProgram(program); gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    const p = gl.getAttribLocation(program, "p"); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
    for (const n of ["box", "half_", "soft", "alpha", "menu", "high"]) this.at[n] = gl.getUniformLocation(program, n);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }
  load() { for (const f of this.films.values()) f.load(); }
  /** How soon its project is needed: 0 is the one on the screen, whose films go first. */
  turn(rank: number) { for (const f of this.films.values()) f.rank = rank; }
  /** Resolves when there is enough to start. */
  ready() { this.load(); openLine(); return [...this.films.values()][0].until(); }
  /** The story got to a picture that has not arrived. Resolves when half a second more is here. */
  late(id: Key, i: number) { const f = this.films.get(id)!; return f.late(i) ? f.until(Math.round(i) + 30) : null; }
  /** This browser can't open the films: only the end of the story can be shown. */
  get plain() { return [...this.films.values()].some((f) => f.plain); }
  /** The story is over: whatever is not on the screen rests. */
  over() { for (const f of this.films.values()) if (!this.drawn.has(f)) f.rest(); }
  resize() {
    this.dpr = Math.min(devicePixelRatio, 2);
    this.w = this.canvas.clientWidth; this.h = this.canvas.clientHeight;
    this.canvas.width = Math.round(this.w * this.dpr); this.canvas.height = Math.round(this.h * this.dpr);
    this.redraw();
  }
  onPaint(fn: () => void) { this.paint = fn; this.redraw(); }
  redraw() {
    if (!this.raf) this.raf = requestAnimationFrame(() => {
      const { gl } = this; this.raf = 0;
      if (!gl || gl.isContextLost() || !this.w) return;
      gl.viewport(0, 0, this.canvas.width, this.canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      this.top = 0; this.drawn.clear();
      this.paint();
    });
  }
  /** Gets the first pictures of a film ready, so the change from one to the other has no gap. */
  warm(id: Key) { if (this.gl) this.films.get(id)!.picture(0, this.gl); }
  /** Paints picture `i` of a film. There are 60 for every second. `place` can depend on the picture that is really there, which on a busy phone may be one or two behind. */
  draw(id: Key, i: number, place: Place | ((i: number) => Place)) {
    const { gl, at } = this, f = this.films.get(id)!;
    if (!gl) return;
    this.drawn.add(f);
    if (!f.picture(i, gl)) return;
    const { box: [x, y, w, h], scale: s, from, to, alpha = 1, soft } = typeof place === "function" ? place(f.plain ? i : Math.max(0, f.shown)) : place;
    gl.bindTexture(gl.TEXTURE_2D, f.texture);
    gl.uniform4f(at.box, (2 * (to[0] + (x - from[0]) * s)) / this.w - 1, 1 - (2 * (to[1] + (y - from[1]) * s)) / this.h, (2 * w * s) / this.w, (-2 * h * s) / this.h);
    gl.uniform3f(at.half_, ...f.layout);
    gl.uniform3f(at.soft, ...(soft ? [(soft[0] - y) / h, (soft[1] - y) / h, soft[2]] as const : [0, 1, 0] as const));
    gl.uniform1f(at.alpha, alpha); gl.uniform1f(at.menu, this.top * this.dpr); gl.uniform1f(at.high, this.canvas.height);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  /** Whatever is painted from here on fades out under the menu, so the menu can be read. */
  clearTop(px: number) { this.top = px; }
  /** Free the decoders when the project is far away. */
  rest() { for (const f of this.films.values()) f.rest(); }
  destroy() { cancelAnimationFrame(this.raf); for (const f of this.films.values()) f.end(); this.gl?.getExtension("WEBGL_lose_context")?.loseContext(); }
}
