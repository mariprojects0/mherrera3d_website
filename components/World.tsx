"use client";
// One project as a full screen: black wings pull it up, its render plays with the scroll,
// its name stands behind it, and only at the end come a short line and the way in.
import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Player, type Key } from "@/lib/player";
import { change, WIPE } from "@/lib/wipe";

gsap.registerPlugin(ScrollTrigger);

export type WorldProps = {
  id: string;
  name: string;
  /** one short line about the project */
  say: string;
  /** color of the header over this world */
  ink: string;
  /** scroll length of the story, in screens */
  length: number;
  clips?: Key[];
  /** draw the render for story position p (0 to 1) */
  paint?: (player: Player, p: number) => void;
  /** move the name and anything else: a timeline that lasts exactly 1 */
  words: (tl: gsap.core.Timeline, q: (s: string) => Element[]) => void;
  /** where in the story the short line and the button appear */
  end: number;
  /** called when there is something to show */
  onReady?: () => void;
  children?: ReactNode;
};

export function World({ id, name, say, ink, length, clips = [], paint, words, end, onReady, children }: WorldProps) {
  const root = useRef<HTMLElement>(null), pin = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = root.current!, box = pin.current!;
    const player = canvas.current ? new Player(canvas.current, clips) : null;
    const at = { p: 0 };
    player?.onPaint(() => paint!(player, at.p));

    const ctx = gsap.context((self) => {
      const wipe = (p: number) => { change(p, box, box.clientWidth, box.clientHeight); el.dataset.in = String(p > 0.72); };
      wipe(0);
      ScrollTrigger.create({ trigger: el, start: "top top", end: () => "+=" + innerHeight * WIPE, onUpdate: (s) => wipe(s.progress), onRefresh: (s) => wipe(s.progress) });

      const tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: el, start: () => `top+=${innerHeight * (WIPE - 0.3)} top`, end: () => `bottom-=${innerHeight * WIPE} bottom`, scrub: true } });
      tl.to(at, { p: 1, duration: 1, onUpdate: () => player?.redraw() }, 0);
      const q = self!.selector as (s: string) => Element[];
      words(tl, q);
      tl.set(q(".tag"), { autoAlpha: 1 }, end).fromTo(q(".tag > *"), { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.06, stagger: 0.015, ease: "power2.out" }, end);
    }, el);

    // load before the visitor gets here, and let go of memory when they are far
    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) player?.load().then(onReady); else player?.rest(); }, { rootMargin: "250% 0px" });
    near.observe(el);
    const ro = new ResizeObserver(() => player?.resize());
    if (canvas.current) ro.observe(canvas.current);
    return () => { ctx.revert(); near.disconnect(); ro.disconnect(); player?.destroy(); };
  }, []);

  return (
    <section ref={root} id={id} aria-label={name} data-ink={ink} className={`world w-${id}`} style={{ height: `${(length + 1 + WIPE * 2) * 100}vh`, marginTop: `${-(1 + WIPE) * 100}vh` }}>
      <div ref={pin} className="pin">
        <div className="ink" />
        <div className="stage">
          <div className="tint" />
          {children}
          {paint && <canvas ref={canvas} aria-hidden="true" />}
          <div className="tag">
            <div><h2>{name}</h2><p>{say}</p></div>
            <a className="go" href={`/work/${id}/`}>See the project</a>
          </div>
        </div>
      </div>
    </section>
  );
}
