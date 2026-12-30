"use client";
import { useEffect, useRef } from "react";

/** A giant word that always fills the width. `split` leaves a gap for the product between two words, in px for a screen of w by h.
 *  `most` is the tallest it may get (share of the height). On tall screens each word gets its own line, unless `inline`. */
export function FitWord({ words, fill = 0.95, tallFill, split, most = 0.62, inline = false }: { words: string[]; fill?: number; tallFill?: number; split?: (w: number, h: number) => number; most?: number; inline?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current!;
    const fit = () => {
      const tall = innerWidth < innerHeight, w = el.clientWidth * (tall ? tallFill ?? fill : fill);
      const parts = [...el.children] as HTMLElement[];
      const rows = tall && !inline, gap = parts.length > 1 ? (tall ? 0.05 * el.clientWidth : split?.(el.clientWidth, innerHeight) ?? 0) : 0;
      el.style.fontSize = "100px"; el.style.columnGap = gap + "px";
      el.style.flexDirection = rows ? "column" : "row";
      if (rows) el.style.fontSize = Math.min(innerHeight * (parts.length > 1 ? 0.17 : 0.3), ...parts.map((l) => (100 * w) / l.offsetWidth)) + "px";
      else {
        const sum = parts.reduce((n, c) => n + c.offsetWidth, 0);
        el.style.fontSize = Math.min(innerHeight * most, (100 * (w - gap)) / sum) + "px";
      }
    };
    fit();
    document.fonts.ready.then(fit);
    const ro = new ResizeObserver(fit); ro.observe(el);
    return () => ro.disconnect();
  }, [fill, tallFill, split, most, inline]);
  return (
    <div ref={box} className="fit" aria-hidden="true">
      {words.map((w) => <span key={w}>{w}</span>)}
    </div>
  );
}
