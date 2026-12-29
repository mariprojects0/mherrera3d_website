// The wings that change the project: the top line of the logo itself, drawn with its own curves.
// Everything here is measured in the units of the logo's SVG, from the notch between the wings (0, 0).
type P = [number, number];
const TIP: P = [130.38, -130.2];
const INNER: [P, P] = [[12.52, -115.7], [108.24, -76.32]]; //  notch -> wing tip
const OUTER: [P, P, P] = [[172.41, -100.07], [128.02, -80.49], [97.44, -72.47]]; //  tip -> down the outer feather

// the outer feather is followed to its widest point: that point touches the side of the screen
const split = (a: P, b: P, c: P, d: P, t: number) => {
  const mix = (p: P, q: P): P => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  const ab = mix(a, b), bc = mix(b, c), cd = mix(c, d), abc = mix(ab, bc), bcd = mix(bc, cd);
  return [ab, abc, mix(abc, bcd)] as [P, P, P];
};
const [F1, F2, SIDE] = split(TIP, ...OUTER, 0.29);
export const LIFT = 130.2 / SIDE[0]; //  height of a wing for each half screen of width

/** How tall the wings stand on this screen, in px. */
export const wingHeight = (w: number, h: number) => Math.min((w / 2) * LIFT, h * 0.78);

// The wings are one stroke of ink, full where they bend and thin at the tips: how low its lower edge hangs at each point of the
// curve, as a share of `stroke`. From the notch, along the wing to its tip, and down the outer feather.
const HANG = { notch: 1.25, inner: [1, 0.8], tip: 0.05, outer: [0.2, 0.12, 0.05] };
export const stroke = (w: number, h: number) => Math.min(h, w * 1.2) * 0.08;

/** SVG path of everything under the wings. `notch` is the y of the point between them, `beat` lifts (+) or lowers (-) the tips, `low` is the lower edge of the stroke. */
export function wings(notch: number, w: number, h: number, beat = 0, low = false) {
  const sx = w / 2 / SIDE[0], sy = wingHeight(w, h) / 130.2, floor = Math.max(h, notch) + 4, hang = low ? stroke(w, h) : 0;
  const at = (s: 1 | -1) => ([x, y]: P, share: number) => `${(w / 2 + s * x * sx).toFixed(2)} ${(notch + y * sy * (1 + beat * (x / 130) ** 2) + share * hang).toFixed(2)}`;
  const l = at(-1), r = at(1), { notch: n, inner: [i1, i2], tip, outer: [o1, o2, o3] } = HANG;
  return `M0 ${floor}L${l(SIDE, o3)}C${l(F2, o2)} ${l(F1, o1)} ${l(TIP, tip)}C${l(INNER[1], i2)} ${l(INNER[0], i1)} ${l([0, 0], n)}C${r(INNER[0], i1)} ${r(INNER[1], i2)} ${r(TIP, tip)}C${r(F1, o1)} ${r(F2, o2)} ${r(SIDE, o3)}L${w} ${floor}Z`;
}

/** Scroll length of the change, in screens. The project before stays still for exactly this long. */
export const WIPE = 1.2;

/** Black wings rise and pull the next project up behind them. p goes from 0 to 1. Says if the menu is already over the next project. */
export function change(p: number, pin: HTMLElement, w: number, h: number) {
  const ink = pin.children[0] as HTMLElement, stage = pin.children[1] as HTMLElement;
  pin.style.visibility = p > 0 ? "visible" : "hidden";
  if (p <= 0) return false;
  if (p >= 1) { ink.style.visibility = "hidden"; stage.style.clipPath = "none"; stage.style.setProperty("--pull", "0px"); return true; }
  const lift = wingHeight(w, h), hang = stroke(w, h), way = h + lift * 1.16 + hang * HANG.notch + 8;
  const e = p * p * (3 - 2 * p) * 0.35 + p * 0.65; //  soft start and landing, still tied to the scroll
  const notch = h + lift * 1.16 - e * way;
  const beat = 0.16 * Math.cos(e * Math.PI * 1.6); //  one slow wingbeat on the way up
  ink.style.visibility = "visible";
  ink.style.clipPath = `path("${wings(notch, w, h, beat)}")`;
  stage.style.clipPath = `path("${wings(notch, w, h, beat, true)}")`;
  stage.style.setProperty("--pull", `${((1 - e) ** 1.5 * h * 0.42).toFixed(1)}px`);
  return notch + hang * 0.8 - lift * 0.78 < 38;
}
