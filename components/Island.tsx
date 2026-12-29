"use client";
// The dynamic island: a black pill that changes its own shape to fit each picture.
// The small pictures at the bottom grow as the mouse goes by, and the big one follows.
import { useEffect, useRef, useState } from "react";
import sizes from "@/lib/stills.json";

const DOCK = 122; // what the island needs around the picture, in height
const WIDE = 1.3; // wider renders are cropped to this, so they can be bigger, unless `whole` asks for all of it

export function Island({ slug, stills, on, whole }: { slug: string; stills: [string, string][]; on: boolean; whole?: boolean }) {
  const stage = useRef<HTMLDivElement>(null), dock = useRef<HTMLDivElement>(null), view = useRef<HTMLDivElement>(null);
  const [now, setNow] = useState(0), [near, setNear] = useState(false), [open, setOpen] = useState(false);
  const [box, setBox] = useState({ w: 0, h: 0, dpr: 1 });
  const size = (sizes as unknown as Record<string, Record<string, [number, number]>>)[slug];

  useEffect(() => {
    const el = stage.current!;
    const ro = new ResizeObserver(() => setBox({ w: el.clientWidth, h: el.clientHeight, dpr: devicePixelRatio || 1 }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  // it arrives as a closed pill and opens
  useEffect(() => { if (!on) { setOpen(false); return; } const t = setTimeout(() => setOpen(true), 380); return () => clearTimeout(t); }, [on]);

  // the shape of the picture: as big as the space allows, and never bigger than the render itself
  const [iw, ih] = size[stills[now][0]], shape = Math.min(iw / ih, whole ? 2 : WIDE);
  const h = Math.max(0, Math.min(box.h - DOCK, (box.w - 20) / shape, (ih * 1.12) / Math.max(1, box.dpr))) * (near || box.w < 600 ? 1 : 0.92);
  const pill = Math.min(box.w, stills.length * 52 + 24);

  // the small pictures swell under the mouse, like the icons of a dock
  const swell = (x: number | null) => {
    const left = dock.current!.getBoundingClientRect().left;
    for (const b of dock.current!.children as HTMLCollectionOf<HTMLElement>) {
      const r = b.offsetLeft + b.offsetWidth / 2 + left;
      b.style.setProperty("--up", x === null ? "0" : Math.max(0, 1 - Math.abs(x - r) / 96).toFixed(3));
    }
  };
  // the big picture leans a little toward the mouse
  const lean = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const r = view.current!.getBoundingClientRect();
    view.current!.style.setProperty("--x", `${(((e.clientX - r.left) / r.width - 0.5) * -3).toFixed(2)}%`);
    view.current!.style.setProperty("--y", `${(((e.clientY - r.top) / r.height - 0.5) * -3).toFixed(2)}%`);
  };
  // on a phone, a swipe changes the picture
  const from = useRef<number | null>(null);
  const swipe = (e: React.PointerEvent) => {
    const d = from.current === null ? 0 : e.clientX - from.current; from.current = null;
    if (Math.abs(d) > 40) setNow((k) => (k + (d < 0 ? 1 : -1) + stills.length) % stills.length);
  };

  return (
    <div ref={stage} className="isle-stage">
      <div className="isle" data-open={open} style={{ width: open ? Math.max(h * shape + 20, pill) : pill }}
        onPointerEnter={(e) => e.pointerType === "mouse" && setNear(true)} onPointerLeave={() => { setNear(false); swell(null); }}>
        <div ref={view} className="isle-view" style={{ height: open ? h : 0 }} onPointerMove={lean}
          onPointerDown={(e) => { if (e.pointerType !== "mouse") from.current = e.clientX; }} onPointerUp={swipe} onPointerCancel={() => { from.current = null; }}>
          {stills.map(([n, line], i) => <img key={n} src={`/work/${slug}/still-${n}.webp`} alt={line} width={size[n][0]} height={size[n][1]} data-on={i === now} aria-hidden={i !== now} draggable={false} />)}
        </div>
        <p className="isle-line" aria-live="polite">{stills[now][1]}</p>
        <div ref={dock} className="isle-dock" onPointerMove={(e) => e.pointerType === "mouse" && swell(e.clientX)}>
          {stills.map(([n, line], i) => (
            <button key={n} type="button" aria-label={line} aria-pressed={i === now} onPointerEnter={(e) => e.pointerType === "mouse" && setNow(i)} onFocus={() => setNow(i)} onClick={() => setNow(i)}>
              <img src={`/work/${slug}/still-${n}-s.webp`} alt="" width={160} height={160} draggable={false} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
