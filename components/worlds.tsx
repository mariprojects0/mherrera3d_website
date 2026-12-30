"use client";
// The four projects of the home page, in order: Halo, JBL, M's Coffee, Instax. Times are seconds of each story.
import type { Player } from "@/lib/player";
import { lerp, smooth } from "@/lib/math";
import { FitWord } from "./FitWord";
import { World } from "./World";

// On upright screens the product rests at `pl.spot`, between the menu and the text. `y` is the scene y of its top, `at` the scene point being placed.
const tall = (pl: Player) => pl.w < pl.h;
const rest = (pl: Player, y: number, at: number) => (pl.spot ? { s: pl.spot.s, y: pl.spot.y + (at - y) * pl.spot.s } : { s: 0.4, y: pl.h * 0.4 });

/** The films go at 60 pictures per second: which one it is at second s, if picture 0 comes at second `start`. */
const at = (s: number, start: number, first = 0, last = Infinity) => Math.min(last, first + Math.max(0, s - start) * 60);

/* ---------- Halo: the petals open one by one, and in the same take the camera steps back until the whole necklace is in view ---------- */
// Pictures of the petals, and of the camera stepping back (blender/halo.py). Height of the flower in the render before and after, its middle, and the top and bottom of the necklace at the end.
const OPEN = 108, BACK = 126, FLOWER = [903, 169], MIDDLE = [684, 1057], TOP = 223, BOTTOM = 1141;
export function HaloWorld() {
  const PULL = 0.15 + OPEN / 60; //  the camera begins to move
  const paint = (pl: Player, s: number) => {
    const t = tall(pl), near = Math.min((pl.h * 0.7) / 900, (pl.w * 0.8) / 840), end = t ? rest(pl, TOP, MIDDLE[1]) : { s: (pl.h / 1080) * 0.96, y: pl.h * 0.815 };
    if (t) pl.clearTop(84);
    pl.draw("halo/story", at(s, 0.15, 0, OPEN + BACK - 1), (i) => {
      // the same soft move as in Blender: from the size that fits the open flower to the one that fits the necklace
      const e = smooth(OPEN - 1, OPEN + BACK - 1, i), scale = near * (end.s / near) ** e, size = (k: number) => FLOWER[0] * (FLOWER[1] / FLOWER[0]) ** k;
      const [big, now, small] = [size(0) * near, size(e) * scale, size(1) * end.s];
      return { box: [0, 0, 1368, 1560], scale, from: [MIDDLE[0], MIDDLE[1]], to: [pl.w / 2, lerp(end.y, pl.h * 0.56, (now - small) / (big - small))] };
    });
  };
  return (
    <World place={1} id="halo" name="Halo" say="Wear the first light. A jewelry film, from first petal to necklace." ink="#f3e6cf" seconds={PULL + BACK / 60 + 0.2} way={PULL + 0.9} share={{ size: [596, BOTTOM - TOP], over: 1, wide: 0.82, behind: 0.45 }}
      clips={["halo/story"]} paint={paint} needs={(s) => ["halo/story", at(s, 0.15)]}
      words={(tl, q) => {
        tl.fromTo(q(".fit"), { opacity: 0, scale: 1.2 }, { opacity: 1, scale: 1, duration: 1.1, ease: "power2.out" }, PULL + 0.9);
      }}>
      <FitWord words={["HALO"]} />
    </World>
  );
}

/* ---------- JBL: it turns to show its back, turns again, and the clip opens once ---------- */
const SPEAKER = (0.8 * 632) / 1140; //  width of the speaker at the end, as a share of the height of a computer screen
export function JblWorld() {
  // pictures 0 to 48 are the first turn. A breath on its back, then the second turn (49 to 111) and the carabiner
  const now = (s: number) => (s < 1.15 ? at(s, 0.15, 0, 48) : at(s, 1.15, 49, 174));
  const paint = (pl: Player, s: number) => {
    const t = tall(pl), end = rest(pl, 575, 1190), aside = smooth(1.6, 2.6, s), near = 1 + 0.06 * (1 - smooth(0, 2.4, s)); //  it never stands still: the camera steps back all along
    const scale = near * (t ? end.s : (pl.h * 0.8) / 1140);
    // a little to the left of the middle: there is more air under the P than next to the 5, and the eye sees that
    pl.draw("jbl/turn", now(s), { box: [120, 540, 840, 1260], scale, from: [540, 1190], to: [t ? pl.w / 2 : lerp(pl.w / 2, (pl.gap ?? pl.w * 0.68) - 0.024 * pl.h, aside), t ? end.y : pl.h * 0.53] });
  };
  return (
    <World place={2} id="jbl" name="JBL Clip 5" say="Get hooked. A speaker that clips on, drops in water and keeps playing." ink="#1a0d06" seconds={3.3} way={2.1} share={{ size: [632, 1031], over: 0.42, wide: 0.8 }}
      clips={["jbl/turn"]} paint={paint} needs={(s) => ["jbl/turn", now(s)]}
      words={(tl, q) => {
        // the color changes when the speaker is seen from its thin side
        tl.to(q(".tint"), { backgroundColor: "#f3ede0", duration: 0.12 }, 0.49).to(q(".tint"), { backgroundColor: "#ff5a15", duration: 0.12 }, 1.46);
        tl.fromTo(q(".fit span"), { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.8, stagger: 0.14, ease: "power3.out" }, 1.85);
      }}>
      <FitWord words={["CLIP", "5"]} split={(w, h) => SPEAKER * h + 0.058 * w} tallFill={0.9} inline most={0.72} />
    </World>
  );
}

/* ---------- M's Coffee: one tin in a streak of light, then the pair ---------- */
export function CoffeeWorld() {
  const PAIR = 1.36; //  the pair begins to come in, over the last pictures of the tin
  const paint = (pl: Player, s: number) => {
    const t = tall(pl), come = smooth(PAIR, PAIR + 0.24, s);
    if (s > PAIR - 0.6 && s <= PAIR) pl.warm("coffee/pair");
    if (s < PAIR + 0.32) pl.draw("coffee/turn", at(s, 0.12, 0, 84), { box: [180, 420, 720, 1080], scale: t ? Math.min((pl.h * 0.6) / 1080, (pl.w * 1.2) / 720) : (pl.h * 0.9) / 1080, from: [540, 960], to: [pl.w / 2, pl.h / 2], alpha: 1 - smooth(PAIR + 0.12, PAIR + 0.32, s) });
    if (s <= PAIR) return;
    // the camera pulls back and the pair settles in front of its name
    const down = smooth(PAIR, PAIR + 1.35, s), end = rest(pl, 636, 960), scale = t ? lerp(Math.min((pl.h * 0.6) / 1160, pl.w / 1000), end.s, down) : ((pl.h * 0.94) / 1160) * lerp(1, 1.06, down);
    pl.draw("coffee/pair", at(s, PAIR, 0, 60), { box: [0, 380, 1080, 1160], scale, from: [540, 960], to: [pl.w / 2, t ? lerp(pl.h * 0.5, end.y, down) : pl.h * lerp(0.5, 0.635, down)], alpha: come });
  };
  return (
    <World place={3} id="coffee" name="M's Coffee" say="Wake up wise. A packaging concept built around my own owl logo." ink="#f6e7d3" seconds={2.9} way={2} share={{ size: [672, 632], over: -0.3, wide: 0.86 }}
      clips={["coffee/turn", "coffee/pair"]} paint={paint} needs={(s) => (s < PAIR ? ["coffee/turn", at(s, 0.12)] : ["coffee/pair", at(s, PAIR)])}
      words={(tl, q) => {
        tl.fromTo(q(".glow"), { opacity: 0.35, scale: 0.8 }, { opacity: 1, scale: 1.15, duration: 2 }, 0);
        tl.fromTo(q(".fit"), { opacity: 0, letterSpacing: "0.02em" }, { opacity: 1, letterSpacing: "-0.03em", duration: 0.9, ease: "power2.out" }, 1.75);
      }}>
      <div className="glow" />
      <FitWord words={["M's Coffee"]} most={0.5} />
    </World>
  );
}

/* ---------- Instax: from the side, the lens slides out and it turns to look at you ---------- */
export function InstaxWorld() {
  const paint = (pl: Player, s: number) => {
    const t = tall(pl), back = smooth(3, 4, s), end = rest(pl, 296, 860), fit = (0.82 * pl.h) / 1300;
    pl.draw("instax/hey", at(s, 0.12, 0, 264), { box: [0, 0, 1280, 1720], from: [610, 860], to: [pl.w / 2, t ? end.y : pl.h * lerp(0.52, 0.645, back)], scale: t ? end.s : fit * (0.94 + 0.06 * smooth(0, 2.2, s) - 0.24 * back) });
  };
  return (
    <World place={4} id="instax" name="Instax Mini 13" say="A product film where the camera is the character." ink="#221445" seconds={4.6} way={2.4} share={{ size: [1103, 1304], over: 0.1, wide: 0.86 }}
      clips={["instax/hey"]} paint={paint} needs={(s) => ["instax/hey", at(s, 0.12)]}
      words={(tl, q) => {
        tl.to(q(".tint"), { backgroundColor: "#fddf85", duration: 0.12 }, 1.95).to(q(".tint"), { backgroundColor: "#a99fe6", duration: 0.25 }, 3.1);
        tl.fromTo(q(".fit"), { yPercent: 30, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.8, ease: "power3.out" }, 3.2);
      }}>
      <FitWord words={["INSTAX"]} fill={0.92} most={0.5} />
    </World>
  );
}
