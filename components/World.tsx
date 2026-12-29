"use client";
// One project as a full screen: black wings pull it up with the scroll, and then its story plays by itself, every time someone comes down to it.
// Its name comes behind the product, and halfway come a short line and the way in. Nothing stops the visitor from going on.
import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Player, type Key } from "@/lib/player";
import { change, WIPE } from "@/lib/wipe";

gsap.registerPlugin(ScrollTrigger);

/** `size`: width and height of the product at the end of its clip, in scene px. `over`: how much of the name it covers. `wide`: the most it may take of the screen's width.
 *  `below`: the name goes under the product instead of over it. */
type Share = { size: [number, number]; over: number; wide: number; below?: boolean };
const HOLD = 0.5; //  screens of scroll the project stays, between its wings and the next ones
const ARRIVED = 0.72; //  how far the wings are when the story starts
const PATIENCE = 2.5; //  the most it waits for its files, in seconds
const MENU = 74, GAP = 14; // px kept free for the menu, and between the product and the text

export type WorldProps = {
  id: string;
  name: string;
  /** one short line about the project */
  say: string;
  /** color of the header over this world */
  ink: string;
  /** how long the story lasts, in seconds. Every other time here is a second of it */
  seconds: number;
  clips: Key[];
  /** draw the render for the second s of the story */
  paint: (player: Player, s: number) => void;
  /** move the name and anything else */
  words: (tl: gsap.core.Timeline, q: (s: string) => Element[]) => void;
  /** when the short line and the button appear */
  way: number;
  /** phones: how the name and the product share the space between the menu and the text */
  share: Share;
  /** called when there is something to show */
  onReady?: () => void;
  children: ReactNode;
};

export function World({ id, name, say, ink, seconds, clips, paint, words, way, share, onReady, children }: WorldProps) {
  const root = useRef<HTMLElement>(null), pin = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = root.current!, box = pin.current!;
    const player = new Player(canvas.current!, clips);
    const at = { s: 0 };
    let told = false, visit = 0;
    player.onPaint(() => paint(player, at.s));

    const ctx = gsap.context((self) => {
      const tl = gsap.timeline({ paused: true, defaults: { ease: "none" }, onComplete: () => player.over() });
      tl.to(at, { s: seconds, duration: seconds, onUpdate: () => player.redraw() }, 0);
      const q = self!.selector as (s: string) => Element[];
      words(tl, q);
      tl.set(q(".tag"), { autoAlpha: 1 }, way).fromTo(q(".tag > *"), { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.12, ease: "power3.out" }, way);

      // whoever comes back up from below finds it finished, and so does whoever lands further down the page
      const tell = () => {
        told = true;
        if (el.getBoundingClientRect().bottom <= innerHeight + 2) { tl.progress(1); return; }
        const mine = ++visit;
        Promise.race([player.ready(), new Promise((r) => setTimeout(r, PATIENCE * 1000))]).then(() => { if (mine === visit) tl.play(); });
      };
      // whoever is above it again, with the project out of sight, will see the story from the start
      const forget = () => { told = false; visit++; tl.pause(0); player.again(); };
      const wipe = (p: number) => {
        el.dataset.in = String(change(p, box, box.clientWidth, box.clientHeight));
        if (p > ARRIVED && !told) tell();
        else if (p <= 0 && told) forget();
      };
      wipe(0);
      ScrollTrigger.create({ trigger: el, start: "top top", end: () => "+=" + innerHeight * WIPE, onUpdate: (s) => wipe(s.progress), onRefresh: (s) => wipe(s.progress) });
    }, el);

    // load before the visitor gets here, and let go of memory when they are far
    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) player.load().then(onReady); else player.rest(); }, { rootMargin: "250% 0px" });
    near.observe(el);
    const ro = new ResizeObserver(() => player.resize());
    ro.observe(canvas.current!);

    // on upright screens the name and the product end up between the menu and the text, whatever the size of the phone
    const stage = box.querySelector<HTMLElement>(".stage")!, tag = box.querySelector<HTMLElement>(".tag")!, word = box.querySelector<HTMLElement>(".fit span")!;
    const settle = () => {
      const w = stage.clientWidth, name = word.offsetHeight, room = tag.offsetTop - GAP - MENU, { size, over, wide, below } = share;
      if (w >= stage.clientHeight || !name) { stage.style.removeProperty("--name"); player.spot = null; player.redraw(); return; }
      const free = name * (1 - over), s = Math.min((wide * w) / size[0], (room - free) / size[1]), top = MENU + (room - free - size[1] * s) * 0.45;
      stage.style.setProperty("--name", `${below ? top + size[1] * s - name * over : top}px`);
      player.spot = { s, y: below ? top : top + free };
      player.redraw();
    };
    const fits = new ResizeObserver(settle);
    [stage, tag, word].forEach((e) => fits.observe(e));
    return () => { visit++; ctx.revert(); near.disconnect(); ro.disconnect(); fits.disconnect(); player.destroy(); };
  }, []);

  return (
    <section ref={root} id={id} aria-label={name} data-ink={ink} className={`world w-${id}`} style={{ height: `${(HOLD + 1 + WIPE * 2) * 100}vh`, marginTop: `${-(1 + WIPE) * 100}vh` }}>
      <div ref={pin} className="pin">
        <div className="ink" />
        <div className="stage">
          <div className="tint" />
          {children}
          <canvas ref={canvas} aria-hidden="true" />
          <div className="tag">
            <div><h2>{name}</h2><p>{say}</p></div>
            <a className="go" href={`/work/${id}/`}>See the project</a>
          </div>
        </div>
      </div>
    </section>
  );
}
