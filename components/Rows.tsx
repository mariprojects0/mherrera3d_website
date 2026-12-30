"use client";
// Two rows of work that move on their own, in opposite directions, and a little faster while the page scrolls.
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { clamp } from "@/lib/math";
import { works, type Work } from "@/lib/works";

const SHAPES = [1.62, 1.28, 1.78, 1.12, 1.46]; // width of the cards, for one of height
const SPEED = 38; // px per second
const SLOW = 24; //  the same, for people who ask for less motion: the rows still move on their own, slower and without following the scroll

function Card({ work, shape, copy, soon }: { work: Work; shape: number; copy: boolean; soon: boolean }) {
  return (
    <a className="card" href={work.href} style={{ aspectRatio: shape }} draggable={false} {...(copy && { "aria-hidden": true, tabIndex: -1 })}>
      <img src={soon ? `/work/${work.id}.webp` : undefined} alt="" width={1200} height={800} loading="lazy" decoding="async" draggable={false} />
      <span><b>{work.name}</b> <i>{work.kind}</i></span>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 18 18 6M8 6h10v10" fill="none" stroke="currentColor" strokeWidth="1.8" /></svg>
    </a>
  );
}

function Row({ list, way, from, wheel, soon }: { list: Work[]; way: 1 | -1; from: number; wheel?: boolean; soon: boolean }) {
  const box = useRef<HTMLDivElement>(null), track = useRef<HTMLDivElement>(null), turn = useRef((_: 1 | -1) => {});
  useEffect(() => {
    const el = box.current!, tr = track.current!, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const s = { x: 0, v: 1, over: false, seen: false, drag: false, moved: 0, last: 0, fling: 0, push: 0, page: scrollY };
    let half = 1;
    const measure = () => { half = tr.scrollWidth / 2; };
    const ro = new ResizeObserver(measure); ro.observe(tr);
    const io = new IntersectionObserver(([e]) => { s.seen = e.isIntersecting; }); io.observe(el);
    const tick = (_: number, ms: number) => {
      const dt = Math.min(ms, 50) / 1000, page = scrollY - s.page; s.page = scrollY;
      if (!s.seen) return;
      s.v += ((s.over ? 0 : 1) - s.v) * (1 - Math.exp(-dt * 4));
      s.fling *= Math.exp(-dt * 3.2);
      if (!s.drag) s.x += way * ((calm ? SLOW : SPEED) * s.v * dt + clamp(page, -60, 60) * 0.16 * (calm ? 0 : 1)) + s.fling * dt;
      const step = s.push * (1 - Math.exp(-dt * 5)); s.push -= step; s.x += step; // the arrows
      const at = ((s.x % half) + half) % half;
      tr.style.transform = `translate3d(${(at - half).toFixed(2)}px,0,0)`;
    };
    gsap.ticker.add(tick);

    const over = (e: PointerEvent) => { if (e.pointerType === "mouse") s.over = true; }, out = () => { s.over = false; };
    const down = (e: PointerEvent) => { if (e.button) return; s.drag = true; s.moved = 0; s.last = e.clientX; s.fling = 0; };
    const move = (e: PointerEvent) => {
      if (!s.drag) return;
      const d = e.clientX - s.last; s.last = e.clientX; s.moved += Math.abs(d); s.x += d; s.fling = clamp(d * 45, -1800, 1800);
      if (s.moved > 8 && !el.hasPointerCapture(e.pointerId)) el.setPointerCapture(e.pointerId);
    };
    const up = () => { s.drag = false; };
    const click = (e: MouseEvent) => { if (s.moved > 8) { e.preventDefault(); e.stopPropagation(); } s.moved = 0; };
    // an arrow brings the next two or three works, whatever the row was doing
    turn.current = (d) => { const go = Math.min(el.clientWidth * 0.62, 1100); s.fling = 0; s.push = clamp(s.push - d * go, -go * 2, go * 2); if (calm) { s.x += s.push; s.push = 0; } };
    // where the page has nothing to scroll, the wheel moves the rows
    const roll = (e: WheelEvent) => { s.push = clamp(s.push + way * (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? -way * e.deltaX : e.deltaY) * 0.9, -1600, 1600); };
    if (wheel) addEventListener("wheel", roll, { passive: true });
    // with the keyboard, the row brings the chosen card into view
    const focus = (e: FocusEvent) => {
      el.scrollLeft = 0;
      if (!(e.target as HTMLElement).matches(":focus-visible")) return; // a finger or the mouse
      s.over = true; s.fling = 0;
      const r = (e.target as HTMLElement).getBoundingClientRect(), b = el.getBoundingClientRect();
      if (r.left < b.left + 20 || r.right > b.right - 20) s.x += b.left + (b.width - r.width) / 2 - r.left;
    };
    const on: [string, any, any?][] = [["pointerenter", over], ["pointerleave", out], ["pointerdown", down], ["pointermove", move], ["pointerup", up], ["pointercancel", up], ["click", click, true], ["focusin", focus], ["focusout", out]];
    on.forEach(([n, f, o]) => el.addEventListener(n, f, o));
    return () => { gsap.ticker.remove(tick); ro.disconnect(); io.disconnect(); removeEventListener("wheel", roll); on.forEach(([n, f, o]) => el.removeEventListener(n, f, o)); };
  }, [way, wheel]);
  // the pictures are made ready one screen before they are needed, so the rows arrive without a hiccup
  useEffect(() => { if (soon) for (const i of track.current!.querySelectorAll("img")) { i.loading = "eager"; i.decode().catch(() => {}); } }, [soon]);
  const arrow = (d: 1 | -1, name: string) => <button type="button" className={d < 0 ? "prev" : "next"} aria-label={name} onClick={() => turn.current(d)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={d < 0 ? "m15 5-7 7 7 7" : "m9 5 7 7-7 7"} /></svg></button>;
  return (
    <div className="lane">
    {arrow(-1, "Show the works before")}
    <div ref={box} className="row">
      <div ref={track} className="track">
        {[false, true].map((copy) => <div key={String(copy)} className="set">{list.map((w, i) => <Card key={w.id} work={w} shape={SHAPES[(i + from) % SHAPES.length]} copy={!copy} soon={soon} />)}</div>)}
      </div>
    </div>
    {arrow(1, "Show more works")}
    </div>
  );
}

const half = Math.ceil(works.length / 2);
/** `soon`: they are about to be seen. Until then their pictures are not asked for */
export const Rows = ({ wheel, soon = true }: { wheel?: boolean; soon?: boolean }) => (
  <div className="rows">
    <Row list={works.slice(0, half)} way={-1} from={0} wheel={wheel} soon={soon} />
    <Row list={works.slice(half)} way={1} from={3} wheel={wheel} soon={soon} />
  </div>
);
