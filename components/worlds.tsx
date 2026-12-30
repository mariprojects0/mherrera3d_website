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

/* ---------- Halo: the petals open one by one, and in one single move the camera steps back to the whole necklace ---------- */
// The two renders join while the camera moves. For that, the flower has to have the same size in both at every moment:
// this is its height in the necklace render, one number for every 5 pictures. In the first render it is always 786.
const FLOWER = [373.2, 323.3, 285.3, 255.2, 231.4, 212.8, 197.8, 185.7, 176.5, 169, 163, 158.5, 155.2, 152.4, 150.4, 149.1, 148.7, 148.5, 148.2, 147.9], OPEN = 786;
const flower = (i: number) => {
  const k = Math.min(FLOWER.length - 2, Math.floor(i / 5)), t = i / 5 - k, b = FLOWER[k], c = FLOWER[k + 1], a = FLOWER[k - 1] ?? 2 * b - c, d = FLOWER[k + 2] ?? c;
  return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3);
};
export function HaloWorld() {
  const PULL = 1.7, REST = 3.8; //  the petals are open, and the camera arrives
  const away = (s: number) => smooth(PULL, REST, s);
  // the necklace render has its own camera, that starts at full speed. Here each picture waits for its turn in the soft move
  const link = (s: number) => { const want = FLOWER[0] * (FLOWER[19] / FLOWER[0]) ** away(s); let i = 0; while (i < 95 && flower(i + 1) >= want) i++; return away(s) >= 1 ? 95 : i; };
  const paint = (pl: Player, s: number) => {
    const t = tall(pl), end = t ? rest(pl, 76, 917) : { s: (pl.h / 1080) * 0.96, y: (pl.h / 1080) * 0.96 * 917 };
    // height of the flower on the screen, from the open flower to the necklace, and the place of its middle
    const big = Math.min((pl.h * 0.7) / 900, (pl.w * 0.8) / 840) * OPEN, small = end.s * FLOWER[19], size = big * (small / big) ** away(s);
    const to: [number, number] = [pl.w / 2, lerp(end.y, pl.h * 0.56, (size - small) / (big - small))];
    if (t) pl.clearTop(84);
    if (s > PULL - 0.6 && s <= PULL) pl.warm("halo/necklace");
    if (s > PULL) {
      pl.draw("halo/necklace", link(s), (i) => {
        const f = flower(i), far = (FLOWER[0] - f) / (FLOWER[0] - FLOWER[19]);
        return { box: [380, 0, 1160, 1080], scale: size / f, from: [lerp(966, 956, far), lerp(636, 917, far)], to, alpha: smooth(PULL, PULL + 0.25, s) };
      });
    }
    // the first flower stays on top while the chain changes, and then goes little by little
    if (s < PULL + 1.1) pl.draw("halo/bloom", at(s, 0.15, 0, 120), { box: [0, 0, 1080, 1560], scale: size / OPEN, from: [540, 1030], to, alpha: 1 - smooth(PULL + 0.45, PULL + 1.1, s), soft: [180, 420, smooth(PULL + 0.2, PULL + 0.5, s)] });
  };
  return (
    <World place={1} id="halo" name="Halo" say="Wear the first light. A jewelry film, from first petal to necklace." ink="#f3e6cf" seconds={4} way={2.6} share={{ size: [607, 836], over: 0.5, wide: 0.82, below: true }}
      clips={["halo/bloom", "halo/necklace"]} paint={paint} needs={(s) => (s > PULL ? ["halo/necklace", link(s)] : ["halo/bloom", at(s, 0.15)])}
      words={(tl, q) => {
        tl.fromTo(q(".fit"), { opacity: 0, scale: 1.2 }, { opacity: 1, scale: 1, duration: 1.1, ease: "power2.out" }, 2.6);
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
    pl.draw("jbl/turn", now(s), { box: [120, 540, 840, 1260], scale, from: [540, 1190], to: [t ? pl.w / 2 : lerp(pl.w / 2, pl.gap ?? pl.w * 0.68, aside), t ? end.y : pl.h * 0.53] });
  };
  return (
    <World place={2} id="jbl" name="JBL Clip 5" say="Get hooked. A speaker that clips on, drops in water and keeps playing." ink="#1a0d06" seconds={3.3} way={2.1} share={{ size: [632, 1031], over: 0.42, wide: 0.8 }}
      clips={["jbl/turn"]} paint={paint} needs={(s) => ["jbl/turn", now(s)]}
      words={(tl, q) => {
        // the color changes when the speaker is seen from its thin side
        tl.to(q(".tint"), { backgroundColor: "#f3ede0", duration: 0.12 }, 0.49).to(q(".tint"), { backgroundColor: "#ff5a15", duration: 0.12 }, 1.46);
        tl.fromTo(q(".fit span"), { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.8, stagger: 0.14, ease: "power3.out" }, 1.85);
      }}>
      <FitWord words={["CLIP", "5"]} split={(w, h) => SPEAKER * h + 0.05 * w} tallFill={0.9} inline most={0.72} />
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
