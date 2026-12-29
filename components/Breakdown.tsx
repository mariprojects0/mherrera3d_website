"use client";
// The product taken apart, on a drawing sheet. Every part is its own render, so it can come apart, go back together,
// and answer to the mouse. Names stand at the sides, each with one straight line to its part and how it was made.
// On phones there is only room for the names: a tap on a part says how it was made.
import { useEffect, useMemo, useRef, useState } from "react";
import data from "@/lib/breakdown.json";
import type { View } from "@/lib/projects";

type Part = { name: string; file: string; box: [number, number, number, number]; go: [number, number]; edge: [number, number][] };
type Props = Extract<View, { parts: unknown }>["parts"] & { slug: string; name: string; on: boolean };
/** The product in one piece, from the same layers. */
export function Whole({ slug }: { slug: string }) {
  const parts = (data as unknown as Record<string, Part[]>)[slug], tall = Math.max(...parts.map((p) => p.box[1] + p.box[3])) + 0.016;
  return <div className="whole" style={{ aspectRatio: 1 / tall }} aria-hidden="true">{parts.map((p) => <img key={p.file} src={`/work/${slug}/parts/${p.file}.webp`} alt="" style={{ left: `${p.box[0] * 100}%`, top: `${(p.box[1] / tall) * 100}%`, width: `${p.box[2] * 100}%` }} />)}</div>;
}
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

export function Breakdown({ slug, name, alt, note, labels, on }: Props) {
  const parts = (data as unknown as Record<string, Part[]>)[slug];
  const sheet = useRef<HTMLElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 }), [open, setOpen] = useState(false), [hot, setHot] = useState<string | null>(null);

  useEffect(() => {
    const el = sheet.current!, ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  // it arrives whole, and then comes apart
  useEffect(() => { if (!on) { setOpen(false); return; } const t = setTimeout(() => setOpen(true), 750); return () => clearTimeout(t); }, [on]);

  const plan = useMemo(() => {
    const { w, h } = size;
    if (!w) return null;
    const small = w < 560, top = small ? 74 : h < 560 ? 76 : 100, bottom = small ? 62 : 74, side = small ? 14 : 30;
    // the space of the product when it is open, and when it is whole. One unit is the width of its picture
    const span = (k: number) => {
      const x = parts.flatMap(({ box, go }) => [box[0] + go[0] * k, box[0] + box[2] + go[0] * k]), y = parts.flatMap(({ box, go }) => [box[1] + go[1] * k, box[1] + box[3] + go[1] * k]);
      return { x0: Math.min(...x), x1: Math.max(...x), y0: Math.min(...y), y1: Math.max(...y) };
    };
    const a = span(1), b = span(0), room = h - top - bottom;
    const u = Math.min(room / (a.y1 - a.y0), (w * (small ? 0.54 : 0.5)) / (a.x1 - a.x0));
    const ox = w / 2 - (u * (a.x0 + a.x1)) / 2, oy = top + room / 2 - (u * (a.y0 + a.y1)) / 2;
    const grow = Math.min(1.5, (room * 0.8) / (u * (b.y1 - b.y0)), (w * 0.66) / (u * (b.x1 - b.x0)));
    const whole = { x: w / 2 - ox - (u * (b.x0 + b.x1)) / 2, y: top + room / 2 - oy - (u * (b.y0 + b.y1)) / 2, grow, cx: ox + (u * (b.x0 + b.x1)) / 2, cy: oy + (u * (b.y0 + b.y1)) / 2 };

    // names: at the height of their part, and never one on top of another
    const gap = small ? 40 : h < 560 ? 48 : 66;
    const tags = labels.flatMap(([n, line, where, at = 0.5]) => {
      const p = parts.find((q) => q.name === n);
      if (!p) return [];
      const y0 = oy + u * (p.box[1] + p.go[1]), ph = u * p.box[3];
      return [{ n, line, where, p, y0, ph, y: y0 + ph * at }];
    });
    for (const where of ["left", "right"]) {
      const col = tags.filter((t) => t.where === where).sort((p, q) => p.y - q.y);
      for (let k = 0; k < 80; k++) col.forEach((t, i) => {
        const next = col[i + 1];
        if (next && next.y - t.y < gap) { const push = (gap - (next.y - t.y)) / 2; t.y -= push; next.y += push; }
        t.y = clamp(t.y, t.y0 + t.ph * 0.08, t.y0 + t.ph * 0.92);
      });
    }
    const names = tags.map((t) => {
      const i = Math.round(clamp((t.y - t.y0) / t.ph, 0, 1) * (t.p.edge.length - 1)), x = ox + u * (t.p.edge[i][t.where === "left" ? 0 : 1] + t.p.go[0]);
      // the words stop before anything that stands next to the line
      const near = parts.flatMap((p) => p.edge.flatMap((e, k) => { const y = oy + u * (p.box[1] + p.go[1] + (p.box[3] * k) / (p.edge.length - 1)); return y > t.y - 22 && y < t.y + 40 ? [ox + u * (e[t.where === "left" ? 0 : 1] + p.go[0])] : []; }));
      const free = t.where === "left" ? Math.min(x, ...near) : w - Math.max(x, ...near);
      return { name: t.n, line: t.line, where: t.where, y: t.y, text: Math.max(small ? 58 : 96, free - side - 14), width: Math.max(60, (t.where === "left" ? x : w - x) - side - 7) };
    });

    // dashed lines: the way each part travels, between it and the next one on the same axis
    const guides: string[] = [];
    for (const p of parts) {
      const next = parts.filter((q) => Math.abs(q.go[0] - p.go[0]) < 0.004 && q.go[1] < p.go[1] - 0.02).sort((q, r) => r.go[1] - q.go[1])[0];
      if (!next) continue;
      const thin = p.box[2] < next.box[2] ? p : next;
      for (const s of [0, 1] as const) {
        const i = thin.edge.reduce((m, e, k) => ((s ? e[1] > thin.edge[m][1] : e[0] < thin.edge[m][0]) ? k : m), 0);
        const x = ox + u * (thin.edge[i][s] + p.go[0]) + (s ? -1 : 1), y = thin.box[1] + (thin.box[3] * i) / (thin.edge.length - 1);
        guides.push(`M${x.toFixed(1)} ${(oy + u * (y + p.go[1])).toFixed(1)}V${(oy + u * (y + next.go[1])).toFixed(1)}`);
      }
    }
    return { small, side, u, ox, oy, whole, names, guides: guides.join("") };
  }, [size, parts, labels]);

  // the layers are pictures with empty corners, so the part under the mouse is the one whose middle is closest
  const find = (e: React.PointerEvent) => {
    if (!open || !plan) return;
    const r = sheet.current!.getBoundingClientRect(), x = (e.clientX - r.left - plan.ox) / plan.u, y = (e.clientY - r.top - plan.oy) / plan.u;
    let best: string | null = null, near = 1.05;
    for (const { name: n, box, go } of parts) { const d = Math.max(Math.abs((x - go[0] - box[0]) / box[2] - 0.5), Math.abs((y - go[1] - box[1]) / box[3] - 0.5)) * 2; if (d < near) { near = d; best = n; } }
    setHot(best);
  };
  const leave = (e: React.PointerEvent) => { if (e.pointerType === "mouse") setHot(null); }; // after a tap, the part stays chosen
  const point = (n: string) => ({ onPointerEnter: () => setHot(n), onPointerLeave: leave });
  return (
    <figure ref={sheet} className="paper" data-open={open} data-hot={hot !== null} aria-label={alt}>
      <i className="reg" /><i className="reg" /><i className="reg" /><i className="reg" />
      <figcaption><b>{name}</b><span>Modeled in Blender<br />{parts.length} layers</span></figcaption>
      {plan && (
        <>
          <svg className="guides" width={size.w} height={size.h} aria-hidden="true"><path d={plan.guides} /></svg>
          <div className="layers" onPointerDown={find} onPointerMove={find} onPointerLeave={leave} style={{ transformOrigin: `${plan.whole.cx}px ${plan.whole.cy}px`, transform: open ? "none" : `translate(${plan.whole.x}px, ${plan.whole.y}px) scale(${plan.whole.grow})` }}>
            {parts.map((p, i) => (
              <img key={p.file} src={`/work/${slug}/parts/${p.file}.webp`} alt="" draggable={false} data-hot={hot === p.name}
                style={{ left: plan.ox + plan.u * p.box[0], top: plan.oy + plan.u * p.box[1], width: plan.u * p.box[2], transform: open ? `translate(${plan.u * p.go[0]}px, ${plan.u * p.go[1]}px)` : "none", transitionDelay: `${(open ? parts.length - 1 - i : i) * 35}ms, 0s` }} />
            ))}
          </div>
          <dl>
            {plan.names.map((t, i) => (
              <div key={t.name} className={t.where} data-hot={hot === t.name} {...point(t.name)} style={{ top: t.y, [t.where]: plan.side, width: t.width, transitionDelay: open ? `${700 + i * 60}ms` : "0ms" }}>
                <dt style={{ width: t.text }}>{t.name}</dt><dd style={{ width: t.text }}>{t.line}</dd>
              </div>
            ))}
          </dl>
        </>
      )}
      <p className="motto" aria-live="polite">{!plan?.small ? note : (open && labels.find(([n]) => n === hot)?.[1]) || "Tap a part to see how it was made."}</p>
      <button type="button" className="apart" onClick={() => setOpen(!open)}>{open ? "Put it together" : "Take it apart"}</button>
    </figure>
  );
}
