"use client";
// One project as a full screen: black wings pull it up, and then its story plays by itself, every time someone comes down to it.
// Its name comes behind the product, and halfway come a short line and the way in. Nothing stops the visitor from going on.
import { useContext, useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { DeckContext } from "@/lib/deck";
import { Player, type Key } from "@/lib/player";
import { Wings } from "./Wings";

/** `size`: width and height of the product at the end of its clip, in scene px. `over`: how much of the name it covers. `wide`: the most it may take of the screen's width.
 *  `behind`: the name goes behind the product, with its middle at this share of the product's height. */
type Share = { size: [number, number]; over: number; wide: number; behind?: number };
const PATIENCE = 5; //  the most it waits for its film, in seconds
const MENU = 74, GAP = 14; // px kept free for the menu, and between the product and the text

export type WorldProps = {
  /** its place in the page: 1 comes after the entrance */
  place: number;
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
  /** the film and the picture that the second s needs */
  needs: (s: number) => [Key, number];
  /** move the name and anything else */
  words: (tl: gsap.core.Timeline, q: (s: string) => Element[]) => void;
  /** when the short line and the button appear */
  way: number;
  /** phones: how the name and the product share the space between the menu and the text */
  share: Share;
  children: ReactNode;
};

export function World({ place, id, name, say, ink, seconds, clips, paint, needs, words, way, share, children }: WorldProps) {
  const deck = useContext(DeckContext), root = useRef<HTMLElement>(null), pin = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = root.current!, box = pin.current!;
    const player = new Player(canvas.current!, clips);
    const at = { s: 0 };
    let visit = 0, timer: ReturnType<typeof setTimeout>, slow = false;
    /** Waits for the film, but not forever. Says if it got tired of waiting. */
    const patient = (film: Promise<void>) => Promise.race([film.then(() => false), new Promise<boolean>((r) => setTimeout(() => r(true), PATIENCE * 1000))]);
    player.onPaint(() => paint(player, at.s));

    const ctx = gsap.context((self) => {
      const tl = gsap.timeline({ paused: true, defaults: { ease: "none" }, onComplete: () => player.over() });
      tl.to(at, { s: seconds, duration: seconds, onUpdate: () => {
        player.redraw();
        // a slow connection: the story waits instead of skipping pictures, unless it got tired of waiting
        const late = !slow && !tl.paused() && player.late(...needs(at.s)), mine = visit;
        if (late) { tl.pause(); patient(late).then((tired) => { if (mine === visit) { slow = tired; tl.play(); } }); }
      } }, 0);
      const q = self!.selector as (s: string) => Element[];
      words(tl, q);
      tl.set(q(".tag"), { autoAlpha: 1 }, way).fromTo(q(".tag > *"), { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.12, ease: "power3.out" }, way);

      deck.add(place, {
        el, pin: box,
        // only the project on the screen and the next one download their pictures, and the ones that are far let go of their memory
        turn: (rank) => { player.turn(rank); if (rank < 2) player.load(); else if (rank > 2) player.rest(); },
        // the story starts when the wings are about to leave, if there are enough pictures
        arrive: (wait) => {
          const mine = ++visit;
          Promise.all([new Promise((r) => { timer = setTimeout(r, wait); }), patient(player.ready())]).then(() => { if (mine !== visit) return; if (player.plain) tl.progress(1); else tl.play(); });
        },
        // whoever comes back up from below finds it finished, and so does whoever lands further down the page
        finish: () => { visit++; tl.progress(1); },
        // whoever is above it again will see the story from the start
        forget: () => { visit++; slow = false; tl.pause(0); player.redraw(); },
      });
    }, el);

    const ro = new ResizeObserver(() => player.resize());
    ro.observe(canvas.current!);

    // on upright screens the name and the product end up between the menu and the text, whatever the size of the phone
    const stage = box.querySelector<HTMLElement>(".stage")!, tag = box.querySelector<HTMLElement>(".tag")!, word = box.querySelector<HTMLElement>(".fit span")!;
    const settle = () => {
      const w = stage.clientWidth, name = word.offsetHeight, room = tag.offsetTop - GAP - MENU, { size, over, wide, behind } = share;
      const [a, b] = [...box.querySelectorAll<HTMLElement>(".fit span")];
      player.gap = b && a.offsetTop === b.offsetTop ? (a.offsetLeft + a.offsetWidth + b.offsetLeft) / 2 + a.parentElement!.offsetLeft : null;
      if (w >= stage.clientHeight || !name) { stage.style.removeProperty("--name"); player.spot = null; player.redraw(); return; }
      const free = behind ? 0 : name * (1 - over), s = Math.min((wide * w) / size[0], (room - free) / size[1]), top = MENU + (room - free - size[1] * s) * 0.45;
      stage.style.setProperty("--name", `${behind ? top + size[1] * s * behind - name / 2 : top}px`);
      player.spot = { s, y: top + free };
      player.redraw();
    };
    const fits = new ResizeObserver(settle);
    [stage, tag, word].forEach((e) => fits.observe(e));
    return () => { visit++; clearTimeout(timer); ctx.revert(); ro.disconnect(); fits.disconnect(); player.destroy(); };
  }, []);

  return (
    <section ref={root} id={id} aria-label={name} data-ink={ink} className={`world w-${id}`}>
      <Wings ref={pin}>
        <div className="tint" />
        {children}
        <canvas ref={canvas} aria-hidden="true" />
        <div className="tag">
          <div><h2>{name}</h2><p>{say}</p></div>
          <a className="go" href={`/work/${id}/`}>See the project</a>
        </div>
      </Wings>
    </section>
  );
}
