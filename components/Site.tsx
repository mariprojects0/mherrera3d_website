"use client";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import Lenis from "lenis";
import { openLine } from "@/lib/player";
import { Deck, DeckContext, deckLength, deckPlace } from "@/lib/deck";
import { CoffeeWorld, HaloWorld, InstaxWorld, JblWorld } from "./worlds";
import { About } from "./About";
import { Nav } from "./Nav";
import { Rows } from "./Rows";
import { Safe } from "./Safe";
import { Wings } from "./Wings";

const Owl = dynamic(() => import("./Owl"), { ssr: false });
const ORDER = ["home", "halo", "jbl", "coffee", "instax", "work"]; // the screens of the deck

export default function Site() {
  const lenis = useRef<Lenis | null>(null), show = useRef<HTMLDivElement>(null), all = useRef<HTMLElement>(null), pin = useRef<HTMLDivElement>(null);
  const [deck] = useState(() => new Deck());
  const [awake, setAwake] = useState(true), [ink, setInk] = useState("#eae2d6"), [away, setAway] = useState(false);
  // the menu comes out together with the logo. If the logo takes too long, it does not wait
  const [owl, setOwl] = useState(false), [loaded, setLoaded] = useState(false), [soon, setSoon] = useState(false);
  const onOwl = useCallback(() => setOwl(true), []);
  useEffect(() => { const t = setTimeout(openLine, owl ? 0 : 6000); return () => clearTimeout(t); }, [owl]);
  useEffect(() => { const t = setTimeout(() => setLoaded(true), owl ? 0 : 4000); return () => clearTimeout(t); }, [owl]);

  useEffect(() => {
    const l = matchMedia("(prefers-reduced-motion: reduce)").matches ? null : new Lenis({ lerp: 0.11 });
    lenis.current = l;
    const tick = (t: number) => l?.raf(t * 1000);
    gsap.ticker.add(tick); gsap.ticker.lagSmoothing(0);

    const still = show.current!.firstElementChild as HTMLElement;
    deck.add(ORDER.length - 1, { el: all.current!, pin: pin.current!, turn: (rank) => { if (rank < 2) setSoon(true); } });
    const ro = new ResizeObserver(() => deck.fit(still.clientWidth, still.clientHeight));
    deck.fit(still.clientWidth, still.clientHeight); ro.observe(still);

    // the header follows the screen under it, and the logo rests as soon as something covers it
    let was = "", lastY = scrollY, hide = false;
    const follow = () => {
      if (!show.current) return;
      const y = scrollY, seen = deck.now === 0;
      deck.look(y);
      let tone = "#eae2d6";
      for (const s of document.querySelectorAll<HTMLElement>("[data-ink]")) if (s.dataset.in ? s.dataset.in === "true" : s.id === "about" && s.getBoundingClientRect().top < 34) tone = s.dataset.ink!;
      // over the projects the header stays; over plain text it steps aside on the way down
      if (Math.abs(y - lastY) > 2) { hide = show.current.getBoundingClientRect().bottom < innerHeight * 0.9 && y > lastY; lastY = y; }
      if (y > 60) setLoaded(true);
      const key = `${seen}${hide}${tone}`;
      if (key !== was) { was = key; setAwake(seen); setInk(tone); setAway(hide); }
    };
    // a link such as /#work opens on that screen
    const goal = location.hash.slice(1), place = ORDER.indexOf(goal), go = (y: number) => (l ? l.scrollTo(y, { immediate: true, force: true }) : scrollTo(0, y));
    if (place > 0) go(deckPlace(place) * still.clientHeight);
    else if (goal === "about") go(show.current!.offsetHeight);
    gsap.ticker.add(follow);
    return () => { gsap.ticker.remove(tick); gsap.ticker.remove(follow); ro.disconnect(); l?.destroy(); };
  }, [deck]);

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
        <DeckContext value={deck}>
          <div ref={show} className="show" style={{ height: `${deckLength(ORDER.length - 1) * 100}vh` }}>
            <div className="deck">
              <section id="home" className="hero">
                <h1 className="unseen">Mariana Herrera Tovar, 3D artist and motion designer</h1>
                <div className="stage" data-ready={owl} aria-hidden="true"><Safe onFail={onOwl}><Owl awake={awake} onReady={onOwl} /></Safe></div>
              </section>
              <HaloWorld />
              <JblWorld />
              <CoffeeWorld />
              <InstaxWorld />
              <section ref={all} id="work" className="all" data-ink="#eae2d6" aria-label="All work">
                <Wings ref={pin}><h2>All work</h2><Rows soon={soon} /></Wings>
              </section>
            </div>
          </div>
        </DeckContext>
        <About />
      </main>
    </>
  );
}
