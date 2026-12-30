// The small films of the home page (scripts/make-films.mjs): how they arrive, and how their pictures come out one by one, exactly when the story asks for them.
import { film, last } from "./files";

export type Key = "halo/story" | "jbl/turn" | "coffee/turn" | "coffee/pair" | "instax/hey";
type Head = { w: number; h: number; gap: number; codec: string; avcc: string; keys: number[]; sizes: number[] };

const AHEAD = 4; //  pictures taken out before they are needed
const RUN = 1e9; //   every new run of a film marks its pictures, so the ones of the run before are told apart

// Every film waits in one line, one at a time: first the ones of the project on the screen, then the ones of the next. The others are not asked for until their turn comes.
// The line stays closed until the logo of the entrance is there, so nothing slows it down.
const line: Film[] = [], coming = new Map<Film, AbortController>();
let open = false;
export const openLine = () => { open = true; next(); };
/** The visitor is leaving: what is on its way stops and goes back to the line, so the next page does not wait behind it. */
export const closeLine = () => { open = false; for (const stop of coming.values()) stop.abort(); };
const next = () => {
  line.sort((a, b) => a.rank - b.rank);
  while (open && line.length && [...coming.keys()].every((f) => line[0].rank < f.rank)) {
    const f = line.shift()!, stop = new AbortController();
    coming.set(f, stop);
    f.fetch(stop.signal).then((done) => { coming.delete(f); if (!done && !f.gone) line.push(f); next(); });
  }
};

export class Film {
  /** how soon its project is needed: 0 is the one on the screen */
  rank = 3;
  gone = false;
  /** this browser can't open the film: its last picture takes its place */
  plain?: ImageBitmap;
  /** the picture that is on the graphics card */
  shown = -1;
  texture: WebGLTexture | null = null;
  private asked = false;
  private head?: Head;
  private able = false; // the browser said it can open it
  private over = false; // it will not come, or the browser can't open it: nobody has to wait for it
  private from: number[] = []; // where each picture starts in the file
  private bytes = new Uint8Array(0);
  private got = 0;
  private since = 0; private before = 0; // when it began to arrive, and with how much
  private decoder?: VideoDecoder;
  private out = new Map<number, VideoFrame>();
  private run = 0; private fed = 0; private want = 0; private failed = 0; private back = false;
  private last = -1; private pace = 1; private hold = 1; private held = 0;
  private waiting: { from: number; go: () => void }[] = [];
  constructor(public id: Key, public set: "d" | "m", private changed: () => void) {}

  load() { if (!this.asked) { this.asked = true; line.push(this); next(); } }
  /** Says if it is over with this file: one that was stopped has to come again. */
  async fetch(signal: AbortSignal) {
    try {
      const r = await fetch(film(this.id, this.set), { signal, priority: "low" });
      if (!r.ok || !r.body) throw new Error(`${r.status}`);
      const reader = r.body.getReader(), first: Uint8Array[] = [];
      let n = 0;
      for (;;) {
        const { done, value } = await reader.read();
        if (done || this.gone) break;
        if (!this.head) {
          first.push(value); n += value.length;
          const all = new Uint8Array(n); first.reduce((at, p) => { all.set(p, at); return at + p.length; }, 0);
          const long = n > 4 ? new DataView(all.buffer).getUint32(0, true) + 4 : Infinity;
          if (n < long) continue;
          this.head = JSON.parse(new TextDecoder().decode(all.subarray(4, long))) as Head;
          this.from = [0]; for (const s of this.head.sizes) this.from.push(this.from.at(-1)! + s);
          this.bytes = new Uint8Array(this.from.at(-1)!);
          this.got = 0; this.since = performance.now(); this.before = n - long; this.add(all.subarray(long));
          if (!(await this.opens())) return this.giveUp();
          this.able = true; this.changed();
        } else this.add(value);
      }
      if (!this.gone && this.got < this.bytes.length) throw new Error("cut");
      return true;
    } catch {
      if (this.gone) return true;
      this.head = undefined; this.got = 0;
      if (signal.aborted) return false;
      return ++this.failed > 2 ? this.giveUp() : false;
    }
  }
  private add(part: Uint8Array) {
    this.bytes.set(part, this.got); this.got += part.length;
    this.waiting = this.waiting.filter((w) => { const yes = this.enough(w.from); if (yes) w.go(); return !yes; });
    this.feed(); this.changed();
  }
  private get count() { return this.head?.sizes.length ?? 0; }
  private has(i: number) { return this.over || (!!this.head && this.from[Math.min(i, this.count - 1) + 1] <= this.got); }
  /** Can the story go on from picture i to the end without stopping? It looks at how fast the rest is coming. */
  private enough(i: number) {
    if (this.over) return true;
    if (!this.head || !this.has(i)) return false;
    const left = this.bytes.length - this.got, time = performance.now() - this.since;
    return !left || (time > 200 && left / ((this.got - this.before) / time) < ((this.count - i) / 60) * 1000 * 0.8);
  }
  /** Resolves when the story can go on from picture i. */
  until(i = 0) { return new Promise<void>((go) => { if (this.enough(i)) go(); else this.waiting.push({ from: i, go }); }); }
  /** Is this picture still on its way? */
  late(i: number) { return !this.has(Math.round(i)); }

  private config(): VideoDecoderConfig {
    const { w, h, gap, codec, avcc } = this.head!;
    return { codec, codedWidth: w * 2 + gap, codedHeight: h, description: Uint8Array.from(atob(avcc), (c) => c.charCodeAt(0)), optimizeForLatency: true, colorSpace: { primaries: "bt709", transfer: "iec61966-2-1", matrix: "bt709", fullRange: false } };
  }
  private async opens() { try { return (await VideoDecoder.isConfigSupported(this.config())).supported; } catch { return false; } }
  private async giveUp() {
    this.able = false; this.over = true; this.rest();
    try { this.plain = await createImageBitmap(await (await fetch(last(this.id))).blob()); this.shown = -1; } catch {}
    this.waiting.forEach((w) => w.go()); this.waiting = [];
    this.changed();
    return true;
  }

  /** Starts again from the picture that stands alone just before i. */
  private go(i: number) {
    for (const f of this.out.values()) f.close();
    this.out.clear(); this.run++;
    this.fed = this.head!.keys.findLast((k) => k <= i)!;
    if (this.decoder) return;
    const mine = this.decoder = new VideoDecoder({
      output: (f) => {
        const i = f.timestamp % RUN;
        if (this.gone || this.decoder !== mine || (f.timestamp - i) / RUN !== this.run) return f.close();
        this.failed = 0;
        this.out.set(i, f); this.trim(); this.feed(); this.changed();
      },
      // browsers take the decoder away from pages that rest in the background: it opens again when it is needed
      error: () => { if (this.decoder !== mine) return; this.decoder = undefined; if (++this.failed > 3) this.giveUp(); else this.changed(); },
    });
    mine.configure(this.config());
  }
  private feed() {
    const d = this.decoder, { count } = this;
    if (!d || d.state !== "configured") return;
    while (this.fed < count && this.fed <= this.want + AHEAD && d.decodeQueueSize < 8 && this.has(this.fed)) {
      const i = this.fed++;
      d.decode(new EncodedVideoChunk({ type: this.head!.keys.includes(i) ? "key" : "delta", timestamp: this.run * RUN + i, data: this.bytes.subarray(this.from[i], this.from[i + 1]) }));
      if (this.fed === count) d.flush().catch(() => {});
    }
  }
  /** Which picture is due at i. The clock of the browser trembles a little, and only rounding would show one picture twice and skip the next.
   *  So it keeps the pace it had, `pace` pictures every `hold` paints, while that is close enough. */
  private due(i: number) {
    if (i === this.last) return this.want;
    this.last = i; this.held++;
    const even = this.want + (this.held < this.hold ? 0 : this.pace), k = Math.max(0, Math.min(this.count - 1, Math.abs(i - even) < 0.7 ? even : Math.round(i)));
    if (k > this.want) { this.pace = Math.min(4, k - this.want); this.hold = this.held; this.held = 0; }
    return k;
  }
  /** Of the pictures that are out, the last one that is due. The ones before it are of no use any more. */
  private trim() {
    let best = -1;
    for (const k of this.out.keys()) if (k <= this.want && k > best) best = k;
    for (const [k, f] of this.out) if (k < best) { f.close(); this.out.delete(k); }
    return best;
  }
  /** Puts picture i on the graphics card, or the closest one before it while that one is coming. */
  picture(i: number, gl: WebGLRenderingContext) {
    const put = (from: TexImageSource) => {
      if (!this.texture) {
        gl.bindTexture(gl.TEXTURE_2D, this.texture = gl.createTexture());
        for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      } else gl.bindTexture(gl.TEXTURE_2D, this.texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, from);
    };
    if (this.plain) { if (this.shown < 0) { put(this.plain); this.shown = 0; } return true; }
    if (!this.head || !this.able) return this.shown >= 0;
    i = this.want = this.due(i);
    if (i !== this.shown) {
      const key = this.head.keys.findLast((k) => k <= i)!;
      const before = i < this.shown && !this.back;
      if (!this.decoder || before || key > this.fed) { this.back = before; this.go(i); }
      const best = this.trim(), f = this.out.get(best);
      if (f && best !== this.shown) { try { put(f); this.shown = best; this.back = false; } catch { this.giveUp(); } f.close(); this.out.delete(best); }
      if (this.shown === this.count - 1) { this.rest(); return true; } //  the last one stays, and the decoder is free
    }
    this.feed();
    return !!this.texture;
  }
  /** Where the halves are, for the shader: width of one half, start of the second one, half a pixel */
  get layout(): [number, number, number] { const { w, gap } = this.head ?? { w: 1, gap: 0 }, all = w * 2 + gap; return this.plain ? [0, 0, 0] : [w / all, (w + gap) / all, 0.5 / all]; }
  /** Frees the decoder. The picture on the screen stays. */
  rest() { const d = this.decoder; this.decoder = undefined; if (d && d.state !== "closed") d.close(); for (const f of this.out.values()) f.close(); this.out.clear(); }
  /** The graphics card lost everything, as phones do in the background. */
  lost() { this.texture = null; this.shown = -1; this.rest(); }
  /** The visitor went to another page: stop downloading and free everything. */
  end() { this.gone = true; coming.get(this)?.abort(); const k = line.indexOf(this); if (k >= 0) line.splice(k, 1); this.rest(); this.bytes = new Uint8Array(0); this.head = undefined; }
}
