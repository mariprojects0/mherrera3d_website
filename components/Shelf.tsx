"use client";
// One page of the menu (Motion, 3D Art or Branding): names on the left, and an island that takes the shape of the one you point at.
import { useEffect, useRef, useState } from "react";
import { outside, slug, works, type Kind } from "@/lib/works";
import { Nav } from "./Nav";

const SHAPES = [1.42, 1.18, 1.3, 0.92, 1.36, 1.05]; // width for one of height

export function Shelf({ kind }: { kind: Kind }) {
  const list = works.filter((w) => w.kind === kind), [now, setNow] = useState(0), w = list[now];
  const stage = useRef<HTMLDivElement>(null), [box, setBox] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = stage.current!, ro = new ResizeObserver(([e]) => setBox({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const shape = SHAPES[now % SHAPES.length], h = Math.max(0, Math.min(box.h - 66, (box.w - 20) / shape));
  return (
    <main className="shelf" style={{ "--tint": w.tint, "--n": list.length, "--len": Math.max(...list.map((x) => x.name.length)) } as React.CSSProperties}>
      <div className="bar"><Nav here={`/${slug(kind)}/`} /></div>
      <div className="names">
        <h1>{kind}</h1>
        <ul>{list.map((x, i) => (
          <li key={x.id} data-on={i === now}>
            <a href={x.href} onPointerEnter={(e) => e.pointerType === "mouse" && setNow(i)} onFocus={() => setNow(i)} {...(outside(x) && { target: "_blank", rel: "noopener" })}>
              <img src={`/work/${x.id}.webp`} alt="" width={1620} height={1080} loading="lazy" /><b>{x.name}</b><span>{x.line}</span>
            </a>
          </li>
        ))}</ul>
      </div>
      <div ref={stage} className="isle-stage">
        <a className="isle" data-open="true" href={w.href} tabIndex={-1} aria-hidden="true" {...(outside(w) && { target: "_blank", rel: "noopener" })} style={{ width: h * shape + 20 }}>
          <div className="isle-view" style={{ height: h }}>{list.map((x, i) => <img key={x.id} src={`/work/${x.id}.webp`} alt="" width={1620} height={1080} data-on={i === now} />)}</div>
          <p className="isle-line">{w.line}<span>See the project</span></p>
        </a>
      </div>
    </main>
  );
}
