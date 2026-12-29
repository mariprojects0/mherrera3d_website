// Plays WebP sequences on a canvas from the scroll position.
// Files load coarse first (every 8th frame), so there is always something to show,
// and only the frames near the current one are kept decoded, so phones do not run out of memory.
import sequences from "./sequences.json";

export type Key = keyof typeof sequences;
const NEAR = 10;

class Clip {
  count: number;
  blobs: (Blob | undefined)[] = [];
  bitmaps = new Map<number, ImageBitmap>();
  pending = new Set<number>();
  started = false;
  private stop = new AbortController();
  constructor(public id: Key, public set: "d" | "m", private changed: () => void) {
    const n = sequences[id].frames;
    this.count = set === "m" ? Math.ceil(n / 2) : n;
  }
  private seen: () => void = () => {};
  private first = new Promise<void>((done) => { this.seen = done; });
  /** Starts loading. Resolves as soon as the clip can be played roughly. */
  load() {
    if (!this.started) { this.started = true; this.fetchAll().then(this.seen, this.seen); }
    return this.first;
  }
  private async fetchAll() {
    const order: number[] = [];
    for (const step of [8, 4, 2, 1]) for (let i = 0; i < this.count; i += step) if (!order.includes(i)) order.push(i);
    const rough = Math.ceil(this.count / 8);
    let got = 0;
    const next = async () => {
      for (let i: number | undefined; !this.stop.signal.aborted && (i = order.shift()) !== undefined; ) {
        try {
          const r = await fetch(`/seq/${this.id}/${this.set}/${String(i).padStart(3, "0")}.webp`, { signal: this.stop.signal });
          if (r.ok) this.blobs[i] = await r.blob();
          if (!this.stop.signal.aborted) this.changed();
        } catch {}
        if (++got === rough) this.seen();
      }
    };
    await Promise.all(Array.from({ length: 6 }, next));
  }
  /** Best decoded frame for position i, while the exact one is being decoded. */
  at(i: number) {
    for (let d = 0; d <= NEAR; d++) for (const k of d ? [i + d, i - d] : [i]) this.decode(k);
    for (const [k, b] of this.bitmaps) if (Math.abs(k - i) > NEAR * 2) { b.close(); this.bitmaps.delete(k); }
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
    createImageBitmap(blob).then((b) => { if (this.stop.signal.aborted) return b.close(); this.bitmaps.set(k, b); this.changed(); }, () => {}).finally(() => this.pending.delete(k));
  }
  rest() { for (const b of this.bitmaps.values()) b.close(); this.bitmaps.clear(); }
  /** The visitor went to another page: stop downloading and free everything. */
  end() { this.stop.abort(); this.rest(); this.blobs = []; }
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
  private paint: () => void = () => {};
  constructor(private canvas: HTMLCanvasElement, ids: Key[]) {
    this.ctx = canvas.getContext("2d")!;
    const set = Math.min(innerWidth, innerHeight) < 600 ? "m" : "d";
    for (const id of ids) this.clips.set(id, new Clip(id, set, () => this.redraw()));
    this.resize();
  }
  /** Loads every clip, the first ones first. Resolves when the first one can be shown. */
  load() {
    const all = [...this.clips.values()], first = all[0].load();
    first.then(async () => { for (const c of all.slice(1)) await c.load(); });
    return first;
  }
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
  draw(id: Key, t: number, p: Place) {
    if (p.alpha === 0) return;
    const c = this.clips.get(id)!;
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
