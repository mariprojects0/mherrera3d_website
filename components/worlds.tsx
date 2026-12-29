"use client";
// The five projects of the home page, in order: Halo, JBL, Gino's, M's Coffee, Instax.
import type { Place, Player } from "@/lib/player";
import { lerp, part, smooth } from "@/lib/math";
import { FitWord } from "./FitWord";
import { World } from "./World";

// On upright screens the product rests at `pl.spot`, between the menu and the text. `y` is the scene y of its top, `at` the scene point being placed.
const tall = (pl: Player) => pl.w < pl.h;
const rest = (pl: Player, y: number, at: number) => (pl.spot ? { s: pl.spot.s, y: pl.spot.y + (at - y) * pl.spot.s } : { s: 0.4, y: pl.h * 0.4 });

/* ---------- Halo: rock, emerald, flower, necklace ---------- */
export function HaloWorld({ onReady }: { onReady?: () => void }) {
  const FULL: Place["box"] = [0, 0, 1920, 1080];
  const paint = (pl: Player, p: number) => {
    const t = tall(pl), cover = Math.max(pl.w / 1920, pl.h / 1080), mid: [number, number] = [pl.w / 2, pl.h / 2];
    if (p < 0.2) {
      // push in until the rock is exactly as big as in the next shot, so the break is one move
      const k = part(p, 0, 0.2), s = lerp(t ? 0.5 : 0.86, 1.9, Math.pow(k, 2.4));
      pl.draw("halo/rock", part(p, 0.01, 0.2), { box: [320, 0, 1280, 1080], scale: cover * s, from: [930, 516], to: [mid[0] - 30 * cover * k, mid[1] - 26 * cover * k] });
      return;
    }
    if (p < 0.43) { pl.draw("halo/burst", part(p, 0.2, 0.42), { box: FULL, scale: cover, from: [960, 540], to: mid }); return; }
    // match cut: the same emerald, now set in gold. All six petals open before anything else happens
    const big = Math.min((pl.h * 0.7) / 900, (pl.w * 0.8) / 840), back = smooth(0.71, 0.83, p);
    // then the camera steps back and the flower hangs from its whole necklace
    const end = t ? rest(pl, 76, 717) : { s: (pl.h / 1080) * 0.96, y: (pl.h / 1080) * 0.96 * 717 }, wide = lerp(big, end.s / 2.11, back);
    const y = lerp(pl.h * 0.56, end.y, back), gone = smooth(0.722, 0.75, p);
    pl.draw("halo/bloom", part(p, 0.43, 0.63), { box: [0, 0, 1080, 1560], scale: wide, from: [540, 1030], to: [mid[0], y], alpha: 1 - gone });
    if (back > 0) pl.draw("halo/necklace", part(p, 0.712, 0.97), { box: [380, 0, 1160, 1080], scale: wide * 2.11, from: [956, 717], to: [mid[0], y], alpha: smooth(0.712, 0.735, p) });
    if (t) pl.clearTop(84);
  };
  return (
    <World id="halo" name="Halo" say="Wear the first light. A jewelry film, from raw rock to necklace." ink="#f3e6cf" length={5} end={0.86} onReady={onReady} share={{ size: [607, 836], over: 0.5, wide: 0.82, below: true }}
      clips={["halo/rock", "halo/burst", "halo/bloom", "halo/necklace"]} paint={paint}
      words={(tl, q) => {
        tl.fromTo(q(".fit"), { opacity: 0, scale: 1.2 }, { opacity: 1, scale: 1, duration: 0.12, ease: "power2.out" }, 0.74);
      }}>
      <FitWord words={["HALO"]} />
    </World>
  );
}

/* ---------- JBL: it turns to show its back, turns again, and the clip opens once ---------- */
export function JblWorld() {
  const paint = (pl: Player, p: number) => {
    const t = tall(pl), end = rest(pl, 567, 1190), s0 = t ? Math.min((pl.h * 0.5) / 1140, (pl.w * 0.86) / 720) : (pl.h * 0.8) / 1140;
    // the first turn, a rest on its back, the second turn, then the carabiner
    const k = p < 0.24 ? part(p, 0.04, 0.24) * 0.25 : p < 0.32 ? 0.25 : p < 0.56 ? lerp(0.25, 0.57, part(p, 0.32, 0.56)) : lerp(0.57, 1, part(p, 0.56, 0.96));
    const aside = smooth(0.56, 0.74, p);
    pl.draw("jbl/turn", k, { box: [120, 540, 840, 1260], scale: t ? lerp(s0, end.s, aside) : s0, from: [534, 1190], to: [pl.w * lerp(0.5, t ? 0.5 : 0.69, aside), t ? lerp(pl.h * 0.52, end.y, aside) : pl.h * lerp(0.52, 0.5, aside)] });
  };
  return (
    <World id="jbl" name="JBL Clip 5" say="Get hooked. A speaker that clips on, drops in water and keeps playing." ink="#1a0d06" length={3.6} end={0.8} share={{ size: [654, 1052], over: 0.42, wide: 0.8 }}
      clips={["jbl/turn"]} paint={paint}
      words={(tl, q) => {
        tl.to(q(".tint"), { backgroundColor: "#f3ede0", duration: 0.03 }, 0.13).to(q(".tint"), { backgroundColor: "#ff5a15", duration: 0.03 }, 0.43);
        tl.fromTo(q(".fit span"), { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.12, stagger: 0.03, ease: "power3.out" }, 0.56);
      }}>
      <FitWord words={["CLIP", "5"]} split={0.27} tallFill={0.9} inline most={0.72} />
    </World>
  );
}

/* ---------- Gino's: the blue cup spins into the red one, and the sign lights up behind ---------- */
export function GinosWorld() {
  return (
    <World id="ginos" name="Gino's Ice Cream" say="A nostalgic, fresh identity, from the storefront to the cup in your hand." ink="#0b3a52" length={3} end={0.78}
      share={{ size: [621, 893], over: 0.62, wide: 0.74, place: (spot, stage) => {
        // on computers the cup steps down in front of the sign; on phones it goes to its place. In its picture of 1024 px it goes from 44 to 937
        const h = stage.clientHeight, cups = stage.querySelector<HTMLElement>(".cups")!, to = cups.parentElement!.style;
        to.setProperty("--to", String(spot ? (spot.s * 1024) / cups.offsetWidth : 0.68));
        to.setProperty("--dy", `${spot ? spot.y + (512 - 44) * spot.s - h / 2 : h * 0.17}px`);
      } }}
      words={(tl, q) => {
        const [blue, red] = [q(".cup.blue"), q(".cup.red")];
        tl.fromTo(q(".cups"), { rotation: -16, y: () => innerHeight * 0.03 }, { rotation: 8, y: () => innerHeight * -0.02, duration: 0.34, ease: "sine.inOut" }, 0);
        // a card flip, so one cup becomes the other
        tl.to(blue, { scaleX: 0, duration: 0.09, ease: "sine.in" }, 0.34).set(blue, { autoAlpha: 0 }, 0.43);
        tl.to(q(".tint"), { backgroundColor: "#d8232f", duration: 0.12 }, 0.37);
        tl.set(red, { autoAlpha: 1 }, 0.43).fromTo(red, { scaleX: 0 }, { scaleX: 1, duration: 0.09, ease: "sine.out" }, 0.43);
        tl.to(q(".cups"), { rotation: -5, duration: 0.3, ease: "sine.inOut" }, 0.4).to(q(".cups"), { rotation: 0, duration: 0.2, ease: "sine.inOut" }, 0.7);
        tl.fromTo(q(".sign"), { scale: 0.7, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.18, ease: "power3.out" }, 0.52);
        tl.to(q(".cups"), { y: 0, duration: 0.2, ease: "sine.inOut" }, 0.5).to(q(".spot"), { "--k": 1, duration: 0.2, ease: "sine.inOut" }, 0.5);
        const el = document.getElementById("ginos")!;
        tl.set(el, { attr: { "data-ink": "#fff6e6" } }, 0.43);
      }}>
      <img className="sign" src="/work/ginos/sign.webp" alt="" width={1600} height={542} />
      <div className="spot"><div className="cups"><div className="pull"><img className="cup blue" src="/work/ginos/cup-blue.webp" alt="" width={940} height={940} /><img className="cup red" src="/work/ginos/cup-red.webp" alt="" width={940} height={940} /></div></div></div>
    </World>
  );
}

/* ---------- M's Coffee: one tin in a streak of light, then the pair ---------- */
export function CoffeeWorld() {
  const paint = (pl: Player, p: number) => {
    const t = tall(pl);
    if (p < 0.46) {
      const s = (t ? Math.min((pl.h * 0.6) / 1080, (pl.w * 1.2) / 720) : (pl.h * 0.9) / 1080) * 1;
      pl.draw("coffee/turn", part(p, 0, 0.46), { box: [180, 420, 720, 1080], scale: s, from: [540, 960], to: [pl.w / 2, pl.h / 2] });
      return;
    }
    // the camera pulls back and the pair settles in front of its name
    const down = smooth(0.62, 0.8, p), end = rest(pl, 636, 960), s = t ? lerp(Math.min((pl.h * 0.6) / 1160, pl.w / 1000), end.s, down) : ((pl.h * 0.94) / 1160) * lerp(1, 1.06, down);
    pl.draw("coffee/pair", part(p, 0.46, 0.94), { box: [0, 380, 1080, 1160], scale: s, from: [540, 960], to: [pl.w / 2, t ? lerp(pl.h * 0.5, end.y, down) : pl.h * lerp(0.5, 0.635, down)] });
  };
  return (
    <World id="coffee" name="M's Coffee" say="Wake up wise. A packaging concept built around my own owl logo." ink="#f6e7d3" length={3.6} end={0.82} share={{ size: [672, 632], over: -0.3, wide: 0.86 }}
      clips={["coffee/turn", "coffee/pair"]} paint={paint}
      words={(tl, q) => {
        tl.fromTo(q(".glow"), { opacity: 0.35, scale: 0.8 }, { opacity: 1, scale: 1.15, duration: 0.6 }, 0);
        tl.fromTo(q(".fit"), { opacity: 0, letterSpacing: "0.02em" }, { opacity: 1, letterSpacing: "-0.03em", duration: 0.2, ease: "power2.out" }, 0.6);
      }}>
      <div className="glow" />
      <FitWord words={["M's Coffee"]} most={0.5} />
    </World>
  );
}

/* ---------- Instax: from the side, the lens slides out and it turns to look at you ---------- */
export function InstaxWorld() {
  const paint = (pl: Player, p: number) => {
    const t = tall(pl), back = smooth(0.6, 0.74, p), end = rest(pl, 298, 860);
    const fit = t ? Math.min((0.51 * pl.h) / 1300, (0.96 * pl.w) / 1110) : (0.82 * pl.h) / 1300;
    const place = (k: number): Place => ({ box: [0, 0, 1280, 1720], from: [610, 860], to: [pl.w / 2, t ? lerp(pl.h * 0.52, end.y, back) : pl.h * lerp(0.52, 0.645, back)], scale: t ? lerp(fit * k, end.s, back) : fit * k });
    if (p < 0.36) pl.draw("instax/wake", part(p, 0.02, 0.35), place(lerp(0.94, 1, part(p, 0, 0.36))));
    else pl.draw("instax/hey", part(p, 0.36, 0.9), place(t ? 1 : lerp(1, 0.76, back)));
  };
  return (
    <World id="instax" name="Instax Mini 13" say="A product film where the camera is the character." ink="#221445" length={3.8} end={0.8} share={{ size: [1115, 1319], over: 0.1, wide: 0.86 }}
      clips={["instax/wake", "instax/hey"]} paint={paint}
      words={(tl, q) => {
        tl.to(q(".tint"), { backgroundColor: "#fddf85", duration: 0.02 }, 0.36).to(q(".tint"), { backgroundColor: "#a99fe6", duration: 0.04 }, 0.62);
        tl.fromTo(q(".fit"), { yPercent: 30, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.12, ease: "power3.out" }, 0.63);
      }}>
      <FitWord words={["INSTAX"]} fill={0.92} most={0.5} />
    </World>
  );
}
