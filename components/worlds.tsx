"use client";
// The four projects of the home page, in order: Halo, JBL, M's Coffee, Instax. Times are seconds of each story.
import type { Place, Player } from "@/lib/player";
import { lerp, part, smooth } from "@/lib/math";
import { FitWord } from "./FitWord";
import { World } from "./World";

// On upright screens the product rests at `pl.spot`, between the menu and the text. `y` is the scene y of its top, `at` the scene point being placed.
const tall = (pl: Player) => pl.w < pl.h;
const rest = (pl: Player, y: number, at: number) => (pl.spot ? { s: pl.spot.s, y: pl.spot.y + (at - y) * pl.spot.s } : { s: 0.4, y: pl.h * 0.4 });

/* ---------- Halo: the petals open one by one, and the flower hangs from its necklace ---------- */
export function HaloWorld({ onReady }: { onReady?: () => void }) {
  const paint = (pl: Player, s: number) => {
    const t = tall(pl), big = Math.min((pl.h * 0.7) / 900, (pl.w * 0.8) / 840), back = smooth(2.15, 3.35, s);
    // all six petals open before anything else happens. Then the camera steps back, to the whole necklace
    // the flower of the second clip starts exactly over the one of the first, 2.11 times smaller and with its middle at 966, 636
    const end = t ? rest(pl, 76, 717) : { s: (pl.h / 1080) * 0.96, y: (pl.h / 1080) * 0.96 * 717 }, wide = lerp(big, end.s / 2.11, back);
    const y = lerp(pl.h * 0.56, end.y, back), gone = smooth(2.22, 2.36, s);
    if (s > 1.4 && s < 2.15) pl.warm("halo/necklace");
    pl.draw("halo/bloom", part(s, 0.15, 2.1), { box: [0, 0, 1080, 1560], scale: wide, from: [540, 1030], to: [pl.w / 2, y], alpha: 1 - gone });
    if (back > 0) pl.draw("halo/necklace", part(s, 2.36, 4.2), { box: [380, 0, 1160, 1080], scale: wide * 2.11, from: [lerp(966, 956, back), lerp(636, 717, back)], to: [pl.w / 2, y], alpha: smooth(2.15, 2.28, s) });
    if (t) pl.clearTop(84);
  };
  return (
    <World id="halo" name="Halo" say="Wear the first light. A jewelry film, from first petal to necklace." ink="#f3e6cf" seconds={4.2} way={2.6} onReady={onReady} share={{ size: [607, 836], over: 0.5, wide: 0.82, below: true }}
      clips={["halo/bloom", "halo/necklace"]} paint={paint}
      words={(tl, q) => {
        tl.fromTo(q(".fit"), { opacity: 0, scale: 1.2 }, { opacity: 1, scale: 1, duration: 0.9, ease: "power2.out" }, 2.5);
      }}>
      <FitWord words={["HALO"]} />
    </World>
  );
}

/* ---------- JBL: it turns to show its back, turns again, and the clip opens once ---------- */
export function JblWorld() {
  const paint = (pl: Player, s: number) => {
    const t = tall(pl), end = rest(pl, 567, 1190), aside = smooth(2.2, 3.1, s);
    // the first turn, a rest on its back, the second turn, then the carabiner
    const k = s < 1.05 ? part(s, 0.15, 1.05) * 0.25 : s < 2.3 ? lerp(0.25, 0.57, part(s, 1.3, 2.3)) : lerp(0.57, 1, part(s, 2.3, 4.1));
    pl.draw("jbl/turn", k, { box: [120, 540, 840, 1260], scale: t ? end.s : (pl.h * 0.8) / 1140, from: [534, 1190], to: [pl.w * (t ? 0.5 : lerp(0.5, 0.69, aside)), t ? end.y : pl.h * lerp(0.52, 0.5, aside)] });
  };
  return (
    <World id="jbl" name="JBL Clip 5" say="Get hooked. A speaker that clips on, drops in water and keeps playing." ink="#1a0d06" seconds={4.2} way={2.2} share={{ size: [654, 1052], over: 0.42, wide: 0.8 }}
      clips={["jbl/turn"]} paint={paint}
      words={(tl, q) => {
        tl.to(q(".tint"), { backgroundColor: "#f3ede0", duration: 0.12 }, 0.52).to(q(".tint"), { backgroundColor: "#ff5a15", duration: 0.12 }, 1.72);
        tl.fromTo(q(".fit span"), { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.7, stagger: 0.14, ease: "power3.out" }, 2.3);
      }}>
      <FitWord words={["CLIP", "5"]} split={0.27} tallFill={0.9} inline most={0.72} />
    </World>
  );
}

/* ---------- M's Coffee: one tin in a streak of light, then the pair ---------- */
export function CoffeeWorld() {
  const paint = (pl: Player, s: number) => {
    const t = tall(pl);
    if (s < 1.6) {
      if (s > 0.8) pl.warm("coffee/pair");
      const scale = t ? Math.min((pl.h * 0.6) / 1080, (pl.w * 1.2) / 720) : (pl.h * 0.9) / 1080;
      pl.draw("coffee/turn", part(s, 0.1, 1.6), { box: [180, 420, 720, 1080], scale, from: [540, 960], to: [pl.w / 2, pl.h / 2] });
      return;
    }
    // the camera pulls back and the pair settles in front of its name
    const down = smooth(1.8, 2.6, s), end = rest(pl, 636, 960), scale = t ? lerp(Math.min((pl.h * 0.6) / 1160, pl.w / 1000), end.s, down) : ((pl.h * 0.94) / 1160) * lerp(1, 1.06, down);
    pl.draw("coffee/pair", part(s, 1.6, 3.2), { box: [0, 380, 1080, 1160], scale, from: [540, 960], to: [pl.w / 2, t ? lerp(pl.h * 0.5, end.y, down) : pl.h * lerp(0.5, 0.635, down)] });
  };
  return (
    <World id="coffee" name="M's Coffee" say="Wake up wise. A packaging concept built around my own owl logo." ink="#f6e7d3" seconds={3.3} way={2.2} share={{ size: [672, 632], over: -0.3, wide: 0.86 }}
      clips={["coffee/turn", "coffee/pair"]} paint={paint}
      words={(tl, q) => {
        tl.fromTo(q(".glow"), { opacity: 0.35, scale: 0.8 }, { opacity: 1, scale: 1.15, duration: 2 }, 0);
        tl.fromTo(q(".fit"), { opacity: 0, letterSpacing: "0.02em" }, { opacity: 1, letterSpacing: "-0.03em", duration: 0.9, ease: "power2.out" }, 1.9);
      }}>
      <div className="glow" />
      <FitWord words={["M's Coffee"]} most={0.5} />
    </World>
  );
}

/* ---------- Instax: from the side, the lens slides out and it turns to look at you ---------- */
export function InstaxWorld() {
  const paint = (pl: Player, s: number) => {
    const t = tall(pl), back = smooth(2.75, 3.4, s), end = rest(pl, 298, 860), fit = (0.82 * pl.h) / 1300;
    const place = (k: number): Place => ({ box: [0, 0, 1280, 1720], from: [610, 860], to: [pl.w / 2, t ? end.y : pl.h * lerp(0.52, 0.645, back)], scale: t ? end.s : fit * k });
    if (s > 1.1 && s < 1.9) pl.warm("instax/hey");
    if (s < 1.9) pl.draw("instax/wake", part(s, 0.15, 1.9), place(lerp(0.94, 1, part(s, 0, 1.9))));
    else pl.draw("instax/hey", part(s, 1.9, 4), place(lerp(1, 0.76, back)));
  };
  return (
    <World id="instax" name="Instax Mini 13" say="A product film where the camera is the character." ink="#221445" seconds={4.1} way={2.2} share={{ size: [1115, 1319], over: 0.1, wide: 0.86 }}
      clips={["instax/wake", "instax/hey"]} paint={paint}
      words={(tl, q) => {
        tl.to(q(".tint"), { backgroundColor: "#fddf85", duration: 0.1 }, 1.9).to(q(".tint"), { backgroundColor: "#a99fe6", duration: 0.2 }, 2.8);
        tl.fromTo(q(".fit"), { yPercent: 30, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.7, ease: "power3.out" }, 2.85);
      }}>
      <FitWord words={["INSTAX"]} fill={0.92} most={0.5} />
    </World>
  );
}
