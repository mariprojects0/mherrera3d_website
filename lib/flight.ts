// The black wings that pull the next project up. They fly by themselves: the shape is drawn once and then only moved,
// so the graphics card does the work and a busy or slow phone does not make them jump.
import { stroke, wingHeight, wings } from "./wipe";

const UP = 900, DOWN = 700; // ms of the flight, to the next project and back
const STEPS = 48; //  positions written down for one flight
const NOTCH = 1.25; //  how low the stroke hangs between the wings (HANG.notch in wipe.ts)
const even = (t: number) => t * t * (3 - 2 * t) * 0.7 + t * 0.3; //  soft start and landing, an even pace in between

/** One screen of the deck, with this inside: .pin > .lift > (svg.ink + .window > .stage). See components/Wings.tsx */
export class Flight {
  /** the project is here, or on its way */
  here = false;
  flying = false;
  private moves: Animation[] = [];
  private menu = UP; //  when the wings have passed the menu
  constructor(private pin: HTMLElement, private landed: (here: boolean) => void) {}

  /** Draws the wings for this size of screen. Inside .lift the notch between the wings is at y = `n`, and their tips at 0. */
  fit(w: number, h: number) {
    const at = this.flying ? this.moves[0].currentTime : null;
    const lift = this.pin.querySelector<HTMLElement>(".lift")!, ink = this.pin.querySelector<SVGElement>(".ink")!, view = this.pin.querySelector<HTMLElement>(".window")!, stage = this.pin.querySelector<HTMLElement>(".stage")!, canvas = stage.querySelector("canvas");
    const n = wingHeight(w, h), hang = stroke(w, h), floor = n + h + hang * NOTCH + 12, low = n + hang * 1.6, from = h + n * 1.16, way = from + hang * NOTCH * 1.05 + 8;
    Object.assign(lift.style, { height: `${floor}px`, transformOrigin: `0 ${n}px` });
    ink.setAttribute("width", `${w}`); ink.setAttribute("height", `${low}`);
    ink.firstElementChild!.setAttribute("d", wings(n, w, h, 0, false, low));
    view.style.clipPath = `path("${wings(n, w, h, 0, true, floor)}")`;

    const frames: [Keyframe[], Keyframe[], Keyframe[]] = [[], [], []];
    this.menu = UP;
    for (let i = 0; i <= STEPS; i++) {
      const e = even(i / STEPS), y = from - e * way, s = 1 + 0.16 * Math.cos(e * Math.PI * 1.6); //  one slow wingbeat on the way up
      frames[0].push({ transform: `translateY(${(y - n).toFixed(2)}px) scaleY(${s.toFixed(5)})` });
      frames[1].push({ transform: `translateY(${(n - y / s).toFixed(2)}px) scaleY(${(1 / s).toFixed(5)})` }); //  the project undoes that, and stays in its place while the wings uncover it
      frames[2].push({ transform: `translateY(${((1 - e) ** 1.5 * h * 0.42).toFixed(2)}px)` }); //  the product comes from a little lower
      if (this.menu === UP && y + hang * 0.8 - n * 0.78 < 38) this.menu = (i / STEPS) * UP;
    }
    for (const m of this.moves) { m.onfinish = null; m.cancel(); }
    this.moves = [lift, stage, canvas].flatMap((el, i) => { if (!el) return []; const m = el.animate(frames[i], { duration: UP, fill: "both" }); m.pause(); return [m]; });
    this.moves[0].onfinish = () => this.land();
    if (at !== null) for (const m of this.moves) { m.currentTime = at; m.playbackRate = this.here ? 1 : -UP / DOWN; m.play(); }
    else if (this.here) this.land();
  }
  /** `now`: without the flight, for someone who opens the page further down */
  go(here: boolean, now: boolean) {
    if (here === this.here && !(now && this.flying)) return;
    const idle = !this.flying;
    this.here = here;
    if (now) { for (const m of this.moves) { m.pause(); m.currentTime = 0; } this.land(); return; }
    this.flying = true;
    this.pin.dataset.at = "air";
    for (const m of this.moves) { if (idle) m.currentTime = here ? 0 : UP; m.playbackRate = here ? 1 : -UP / DOWN; m.play(); }
  }
  /** The wings have left the menu behind, and it takes the color of the new project. */
  get past() { return this.flying ? ((this.moves[0].currentTime as number) ?? 0) > this.menu : this.here; }
  private land() {
    this.flying = false;
    this.pin.dataset.at = this.here ? "here" : "away";
    if (this.here) for (const m of this.moves) m.cancel(); //  at rest nothing is cut or moved: the project is a plain screen
    this.landed(this.here);
  }
}
