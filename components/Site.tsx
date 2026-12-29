"use client";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { openLine } from "@/lib/player";
import { change, WIPE } from "@/lib/wipe";
import { CoffeeWorld, HaloWorld, InstaxWorld, JblWorld } from "./worlds";
import { About } from "./About";
import { Nav } from "./Nav";
import { Rows } from "./Rows";
import { Safe } from "./Safe";

const Owl = dynamic(() => import("./Owl"), { ssr: false });
gsap.registerPlugin(ScrollTrigger);

const PINNED = ".world, .all"; // screens that arrive with the wings
const landing = (el: Element) => (el.matches(PINNED) ? innerHeight * (WIPE + 0.02) : 0);

export default function Site() {
  const lenis = useRef<Lenis | null>(null), hero = useRef<HTMLElement>(null), all = useRef<HTMLElement>(null), pin = useRef<HTMLDivElement>(null);
  const [awake, setAwake] = useState(true), [ink, setInk] = useState("#eae2d6"), [away, setAway] = useState(false);
  // the entrance is only the logo; the menu comes when the rest is ready
  const [owl, setOwl] = useState(false), [first, setFirst] = useState(false), [loaded, setLoaded] = useState(false);
  const onOwl = useCallback(() => setOwl(true), []), onFirst = useCallback(() => setFirst(true), []);
  useEffect(() => { const t = setTimeout(openLine, owl ? 0 : 6000); return () => clearTimeout(t); }, [owl]);
  useEffect(() => { const t = setTimeout(() => setLoaded(true), owl && first ? 1600 : 9000); return () => clearTimeout(t); }, [owl, first]);

  useEffect(() => {
    const l = matchMedia("(prefers-reduced-motion: reduce)").matches ? null : new Lenis({ lerp: 0.11 });
    lenis.current = l;
    const tick = (t: number) => l?.raf(t * 1000);
    l?.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(tick); gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      const wipe = (p: number) => { if (all.current && pin.current) all.current.dataset.in = String(change(p, pin.current, innerWidth, pin.current.clientHeight)); };
      wipe(0);
      ScrollTrigger.create({ trigger: all.current, start: "top top", end: () => "+=" + innerHeight * WIPE, onUpdate: (s) => wipe(s.progress), onRefresh: (s) => wipe(s.progress) });
    });

    // the header follows the screen under it, and the logo rests when nobody sees it
    let was = "", lastY = scrollY, hide = false;
    const follow = () => {
      if (!hero.current) return;
      const y = scrollY, seen = y < hero.current.offsetHeight - innerHeight;
      let tone = "#eae2d6";
      for (const s of document.querySelectorAll<HTMLElement>("[data-ink]")) if (s.matches(PINNED) ? s.dataset.in === "true" : s.getBoundingClientRect().top < 34) tone = s.dataset.ink!;
      // over the projects the header stays; over plain text it steps aside on the way down
      if (Math.abs(y - lastY) > 2) { hide = all.current!.getBoundingClientRect().bottom < innerHeight * 0.9 && y > lastY; lastY = y; }
      if (y > 60) setLoaded(true);
      const key = `${seen}${hide}${tone}`;
      if (key !== was) { was = key; setAwake(seen); setInk(tone); setAway(hide); }
    };
    gsap.ticker.add(follow);
    document.fonts.ready.then(() => ScrollTrigger.refresh());
    // a link such as /#work opens on the finished screen, not at the start of its entrance
    const goal = document.getElementById(location.hash.slice(1) || "home");
    if (goal && goal !== hero.current) requestAnimationFrame(() => {
      const y = goal.getBoundingClientRect().top + scrollY + landing(goal);
      l ? l.scrollTo(y, { immediate: true, force: true }) : scrollTo(0, y);
    });
    return () => { ctx.revert(); gsap.ticker.remove(tick); gsap.ticker.remove(follow); l?.destroy(); };
  }, []);

  const home = (e: React.MouseEvent) => {
    e.preventDefault(); e.stopPropagation();
    if (lenis.current) lenis.current.scrollTo(0, { duration: 2.4, easing: (t) => 1 - Math.pow(1 - t, 4) });
    else scrollTo(0, 0);
  };

  return (
    <>
      <header className="top" style={{ color: ink }} data-away={away} data-on={loaded}>
        <Nav onHome={home} />
      </header>

      <main>
        <section ref={hero} id="home" className="hero" style={{ height: `${(1.1 + WIPE) * 100}vh` }}>
          <h1 className="unseen">Mariana Herrera Tovar, 3D artist and motion designer</h1>
          <div className="stage" data-ready={owl} aria-hidden="true"><Safe onFail={onOwl}><Owl awake={awake} onReady={onOwl} /></Safe></div>
        </section>

        <HaloWorld onReady={onFirst} />
        <JblWorld />
        <CoffeeWorld />
        <InstaxWorld />

        <section ref={all} id="work" className="all" data-ink="#eae2d6" aria-label="All work" style={{ height: `${(1 + WIPE) * 100}vh`, marginTop: `${-(1 + WIPE) * 100}vh` }}>
          <div ref={pin} className="pin">
            <div className="ink" />
            <div className="stage"><h2>All work</h2><Rows /></div>
          </div>
        </section>

        <About />
      </main>
    </>
  );
}
