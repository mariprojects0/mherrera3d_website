"use client";
// Going from one page to another: the same thin black wings of the home page sweep up the screen and pull the color of the next page behind them.
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { closeLine } from "@/lib/player";
import { stroke, wingHeight, wings } from "@/lib/wipe";
import { ground } from "@/lib/works";

export function Passage() {
  const router = useRouter(), path = usePathname(), box = useRef<HTMLDivElement>(null);
  const trip = useRef<{ menu: boolean } | null>(null), run = useRef<gsap.core.Tween | null>(null);

  // k is how far the wings have flown, from 0 to 1. The phone's menu is black already: from there, the black leaves with the wings
  const draw = (k: number, menu: boolean) => {
    const w = innerWidth, h = innerHeight, rise = wingHeight(w, h) * 1.16, y = h + rise - k * (h + rise + stroke(w, h) * 1.3 + 12), beat = 0.14 * Math.cos(k * Math.PI * 1.4);
    const [color, ink] = box.current!.children as unknown as HTMLElement[], under = wings(y, w, h, beat, true);
    color.style.clipPath = menu ? "inset(100%)" : `path("${under}")`;
    ink.style.clipPath = `path(evenodd, "${menu ? `M0 0H${w}V${h + 4}H0Z` : wings(y, w, h, beat)}${under}")`;
  };
  const show = (on: boolean) => gsap.set(box.current, { visibility: on ? "visible" : "hidden", opacity: 1 });

  useEffect(() => {
    const inside = (e: Event) => {
      const a = (e.target as Element).closest?.("a");
      if (!a || a.target || a.origin !== location.origin || a.hasAttribute("download") || /\.\w+$/.test(a.pathname)) return;
      return a;
    };
    const click = (e: MouseEvent) => {
      const a = inside(e);
      if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (a.pathname === location.pathname) { if (!a.hash) e.preventDefault(); return; }
      e.preventDefault();
      if (trip.current) return;
      const to = a.pathname + a.hash;
      document.documentElement.dataset.to = to;
      closeLine();
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) { router.push(to); return; }
      const menu = !!a.closest("dialog"), mine = (trip.current = { menu }), s = { k: 0 };
      router.prefetch(to);
      (box.current!.firstChild as HTMLElement).style.background = ground(a.pathname);
      run.current?.kill();
      draw(0, menu); show(true);
      run.current = menu ? gsap.delayedCall(0.35, () => router.push(to)) : gsap.to(s, { k: 1, duration: 0.85, ease: "power2.inOut", onUpdate: () => draw(s.k, false), onComplete: () => router.push(to) });
      // if the next page does not arrive, go there the usual way
      setTimeout(() => { if (trip.current === mine && location.pathname !== a.pathname) location.href = to; }, 5000);
    };
    const near = (e: Event) => { const a = inside(e); if (a && a.pathname !== location.pathname) router.prefetch(a.pathname); };
    document.addEventListener("click", click);
    document.addEventListener("pointerover", near, { passive: true });
    return () => { document.removeEventListener("click", click); document.removeEventListener("pointerover", near); };
  }, [router]);

  // the next page is here
  useEffect(() => {
    const was = trip.current, s = { k: 0 }, done = () => show(false);
    trip.current = null;
    delete document.documentElement.dataset.to;
    run.current?.kill();
    if (!was) { done(); return; }
    run.current = was.menu
      ? gsap.to(s, { k: 1, duration: 0.85, delay: 0.1, ease: "power2.inOut", onUpdate: () => draw(s.k, true), onComplete: done })
      : gsap.to(box.current, { opacity: 0, duration: 0.45, delay: 0.08, ease: "none", onComplete: done });
  }, [path]);

  return <div ref={box} className="passage" aria-hidden="true"><i /><i /></div>;
}
