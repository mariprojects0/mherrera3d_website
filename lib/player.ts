// Plays WebP sequences on a canvas. Whoever uses it says which moment to paint.
// Files load coarse first (every 8th frame), so there is always something to show,
// and only the frames near the current one are kept decoded, so phones do not run out of memory.
import sequences from "./sequences.json";

export type Key = keyof typeof sequences;
const NEAR = 10;

// Every file waits in one line: first the ones of the project on the screen, then half of the frames of the others, in the order of the page, and the rest at the end.
// The line stays closed until the logo of the entrance is there, so nothing slows it down.
type Job = { clip: Clip; i: number; turn: number };
const line: Job[] = [], flying = new Map<Job, AbortController>();
let open = false;
export const openLine = () => { open = true; pump(); };
/** The visitor is leaving: what is on its way stops and goes back to the line, so the next page does not wait behind it. */
export const closeLine = () => { open = false; for (const stop of flying.values()) stop.abort(); };
const pump = () => {
  const turn = (j: Job) => j.turn - (j.clip.front ? 1e6 : 0);
  while (open && flying.size < 8 && line.length) {
    const [job] = line.splice(line.reduce((m, j, k) => (turn(j) < turn(line[m]) ? k : m), 0), 1), stop = new AbortController();
    flying.set(job, stop);
    job.clip.fetch(job.i, stop.signal).then((done) => { flying.delete(job); if (!done && !job.clip.gone) line.push(job); pump(); });
  }
};

class Clip {
  count: number;
  blobs: (Blob | undefined)[] = [];
  bitmaps = new Map<number, ImageBitmap>();
  pending = new Set<number>();
  front = false;
  near = NEAR;
  private got = 0;
  gone = false;
  private seen: () => void = () => {};
  private enough: () => void = () => {};
  /** something to show */
  first = new Promise<void>((done) => { this.seen = done; });
  /** enough frames to start: the ones in between keep coming while it plays */
  ready = new Promise<void>((done) => { this.enough = done; });
  constructor(public id: Key, public set: "d" | "m", private changed: () => void) {
    this.count = sequences[id][set];
  }
  /** `place` is the place of its project on the page, `k` its own place among the clips of the project. */
  load(place: number, k: number) {
    const asked = new Set<number>();
    [8, 4, 2, 1].forEach((step, level) => {
      for (let i = 0; i < this.count; i += step) if (!asked.has(i)) { asked.add(i); line.push({ clip: this, i, turn: (step === 1 ? 1e5 : 0) + place * 1e3 + level * 100 + k }); }
    });
    pump();
  }
  /** Says if it is over with this file: a file that was stopped has to come again. */
  async fetch(i: number, signal: AbortSignal) {
    try {
      const r = await fetch(`/seq/${this.id}/${this.set}/${String(i).padStart(3, "0")}.webp`, { signal, priority: "low" });
      const blob = r.ok ? await r.blob() : undefined;
      if (this.gone) return true;
      this.blobs[i] = blob;
      this.changed();
    } catch { if (signal.aborted) return false; }
    this.got++;
    if (this.got === Math.ceil(this.count / 8)) this.seen();
    if (this.got === Math.ceil(this.count / 4)) this.enough();
    return true;
  }
  /** Best decoded frame for position i, while the exact one is being decoded. */
  at(i: number) {
    for (let d = 0; d <= this.near; d++) for (const k of d ? [i + d, i - d] : [i]) this.decode(k);
    if (this.near || this.bitmaps.has(i)) for (const [k, b] of this.bitmaps) if (Math.abs(k - i) > this.near * 2) { b.close(); this.bitmaps.delete(k); }
    let best = -1;
    for (const k of this.bitmaps.keys()) if (best < 0 || Math.abs(k - i) < Math.abs(best - i)) best = k;
    if (best < 0) this.decodeNearest(i);
    return this.bitmaps.get(best);
  }
  private decodeNearest(i: number) {
    let best = -1;
    this.blobs.forEach((b, k) => { if (b && (best < 0 || Math.abs(k - i) < Math.abs(best - i))) best = k; });
    if (best >= 0) this.decode(best);
  }
  private decode(k: number) {
    const blob = this.blobs[k];
    if (!blob || this.bitmaps.has(k) || this.pending.has(k)) return;
    this.pending.add(k);
    createImageBitmap(blob).then((b) => { if (this.gone) return b.close(); this.bitmaps.set(k, b); this.changed(); }, () => {}).finally(() => this.pending.delete(k));
  }
  rest() { for (const b of this.bitmaps.values()) b.close(); this.bitmaps.clear(); }
  /** The visitor went to another page: stop downloading and free everything. */
  end() { this.gone = true; for (const [job, stop] of flying) if (job.clip === this) stop.abort(); for (let k = line.length; k--; ) if (line[k].clip === this) line.splice(k, 1); this.rest(); this.blobs = []; }
}

export type Place = {
  /** where in the original scene this clip was cut from: x, y, width, height */
  box: [number, number, number, number];
  /** screen px per scene px */
  scale: number;
  /** scene point that lands on the screen point */
  from: [number, number];
  to: [number, number];
  alpha?: number;
};

/** Where the product rests on an upright screen: its scale, and the y of its top. */
export type Spot = { s: number; y: number };

export class Player {
  w = 0; h = 0;
  spot: Spot | null = null;
  private clips = new Map<Key, Clip>();
  private ctx: CanvasRenderingContext2D;
  private raf = 0;
  private last?: Clip;
  private asked = false;
  private static made = 0;
  private place = Player.made++;
  private paint: () => void = () => {};
  constructor(private canvas: HTMLCanvasElement, ids: Key[]) {
    this.ctx = canvas.getContext("2d")!;
    const set = Math.min(innerWidth, innerHeight) < 600 ? "m" : "d";
    for (const id of ids) this.clips.set(id, new Clip(id, set, () => this.redraw()));
    this.resize();
  }
  /** Loads every clip. Resolves when the first one can be shown. */
  load() {
    const all = [...this.clips.values()];
    if (!this.asked) { this.asked = true; all.forEach((c, k) => c.load(this.place, k)); }
    return all[0].first;
  }
  /** Its project is on the screen: its files go first. Resolves when there is enough to start. */
  ready() {
    this.load();
    for (const c of this.clips.values()) c.front = true;
    openLine();
    return Promise.all([...this.clips.values()].map((c) => c.ready));
  }
  /** The story is over: its last frame is all that stays in memory. */
  over() { for (const c of this.clips.values()) { c.front = false; c.near = 0; if (c !== this.last) c.rest(); } this.redraw(); }
  /** The story goes back to its start, to be played again. */
  again() { for (const c of this.clips.values()) c.near = NEAR; this.redraw(); }
  resize() {
    const r = this.canvas.getBoundingClientRect(), dpr = Math.min(devicePixelRatio, 2);
    this.w = r.width; this.h = r.height;
    this.canvas.width = Math.round(r.width * dpr); this.canvas.height = Math.round(r.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.ctx.imageSmoothingQuality = "high";
    this.redraw();
  }
  onPaint(fn: () => void) { this.paint = fn; this.redraw(); }
  redraw() { if (!this.raf) this.raf = requestAnimationFrame(() => { this.raf = 0; this.ctx.clearRect(0, 0, this.w, this.h); this.paint(); }); }
  /** Gets the first frames of the next clip ready, so the change from one to the other has no gap. */
  warm(id: Key) { this.clips.get(id)!.at(0); }
  draw(id: Key, t: number, p: Place) {
    if (p.alpha === 0) return;
    const c = (this.last = this.clips.get(id)!);
    const b = c.at(Math.round(Math.min(1, Math.max(0, t)) * (c.count - 1)));
    if (!b) return;
    const [x, y, w, h] = p.box, s = p.scale;
    this.ctx.globalAlpha = p.alpha ?? 1;
    this.ctx.drawImage(b, p.to[0] + (x - p.from[0]) * s, p.to[1] + (y - p.from[1]) * s, w * s, h * s);
    this.ctx.globalAlpha = 1;
  }
  /** The picture fades out under the menu, so the menu can be read. */
  clearTop(px: number) {
    const g = this.ctx.createLinearGradient(0, 0, 0, px);
    g.addColorStop(0, "rgb(0 0 0 / .85)"); g.addColorStop(0.55, "rgb(0 0 0 / .7)"); g.addColorStop(1, "rgb(0 0 0 / 0)");
    this.ctx.globalCompositeOperation = "destination-out";
    this.ctx.fillStyle = g; this.ctx.fillRect(0, 0, this.w, px);
    this.ctx.globalCompositeOperation = "source-over";
  }
  /** Free decoded frames when the world is far away. */
  rest() { for (const c of this.clips.values()) c.rest(); }
  destroy() { cancelAnimationFrame(this.raf); for (const c of this.clips.values()) c.end(); }
}
