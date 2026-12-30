// The home page is a deck: the entrance, the projects and all the work lie one over the other on the same still screen.
// The scroll only says which one is on top. When it passes a mark, the wings bring the next one by themselves, and the visitor can go on scrolling.
import { createContext } from "react";
import { Flight } from "./flight";

const STEP = 1.15; //  screens of scroll from one project to the next
const FIRST = 0.12; //  screens of scroll before the first wings
const LAST = 0.75; //  screens that all the work stays before the end of the page comes
const SLACK = 0.04; //  a small move back does not call the wings again

/** Height of a deck with this many screens after the entrance, in screens. */
export const deckLength = (screens: number) => FIRST + (screens - 1) * STEP + LAST + 1;
/** Where to scroll to see one of them, in screens. */
export const deckPlace = (place: number) => (place ? FIRST + (place - 1) * STEP + 0.1 : 0);

export type Screen = {
  el: HTMLElement;
  pin: HTMLElement;
  /** how soon it is needed: 0 it is on top, 1 it comes next, 2 it was the last one, 3 it is far */
  turn?: (rank: number) => void;
  /** someone comes down to it. `wait`: ms until it can be seen */
  arrive?: (wait: number) => void;
  /** something covers it, or someone passed it: it stays as it ends */
  finish?: () => void;
  /** it went down again, out of sight */
  forget?: () => void;
};

export class Deck {
  /** the one on top. 0 is the entrance */
  now = 0;
  private started = false;
  private last = 0;
  private h = 1;
  private list: { screen: Screen; wings: Flight }[] = [];

  add(place: number, screen: Screen) {
    this.list[place - 1] = { screen, wings: new Flight(screen.pin, (here) => { screen.el.dataset.in = String(here); if (here) this.list[place - 2]?.screen.finish?.(); else screen.forget?.(); this.dress(); }) };
  }
  fit(w: number, h: number) { this.h = h; for (const { wings } of this.list) wings.fit(w, h); }
  /** On every frame, with the scroll of the page. */
  look(y: number) {
    const at = y / this.h, mark = (k: number) => FIRST + (k - 1) * STEP;
    let n = Math.max(0, Math.min(this.list.length, Math.floor((at - FIRST) / STEP) + 1));
    if (n === this.now - 1 && at > mark(this.now) - SLACK) n = this.now;
    if (n !== this.now || !this.started) this.move(n, !this.started || Math.abs(y - this.last) > this.h * 1.2);
    this.last = y;
    for (const { screen, wings } of this.list) if (wings.flying) screen.el.dataset.in = String(wings.past);
  }
  private move(n: number, jump: boolean) {
    const before = this.started ? this.now : 0;
    this.now = n; this.started = true;
    this.dress();
    this.list.forEach(({ wings }, i) => wings.go(i < n, jump));
    this.list.forEach(({ screen, wings }, i) => {
      if (!wings.flying) screen.el.dataset.in = String(wings.past);
      screen.turn?.(i === n - 1 ? 0 : i === n ? 1 : i === n - 2 ? 2 : 3);
      if (i >= before && i < n - 1) screen.finish?.();
    });
    if (n > before) this.list[n - 1].screen.arrive?.(jump ? 0 : 550);
  }
  /** Only the one on top, its neighbours and whatever flies are drawn. The next one waits ready under the edge of the screen. */
  private dress() { this.list.forEach(({ screen: { pin }, wings }, i) => { pin.dataset.on = String(wings.flying || Math.abs(i + 1 - this.now) < 2); pin.inert = i + 1 !== this.now; }); }
}

export const DeckContext = createContext<Deck>(null!);
