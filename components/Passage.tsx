"use client";
// Going from one page to another: the same black wings of the home page rise over the screen and pull the next page up.
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { wingHeight, wings } from "@/lib/wipe";

export function Passage() {
  const router = useRouter(), path = usePathname(), ink = useRef<HTMLDivElement>(null);
  const trip = useRef<{ from: string } | null>(null);

  // `over` is how far the wings have covered the old page, `out` how far they have left the new one, both from 0 to 1
  const draw = (over: number, out: number) => {
    const w = innerWidth, h = innerHeight, lift = wingHeight(w, h) * 1.16, y = (k: number) => h + lift - k * (h + lift + 12), beat = 0.14 * Math.cos((over + out) * Math.PI * 0.9);
    ink.current!.style.visibility = over > 0 && out < 1 ? "visible" : "hidden";
    ink.current!.style.clipPath = `path(evenodd, "${wings(y(over), w, h, beat)}${out > 0 ? wings(y(out), w, h, beat) : ""}")`;
  };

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
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) { router.push(to); return; }
      const mine = (trip.current = { from: location.pathname });
      router.prefetch(to);
      const s = { k: 0 };
      gsap.to(s, { k: 1, duration: 0.7, ease: "power2.inOut", onUpdate: () => draw(s.k, 0), onComplete: () => router.push(to) });
      // if the next page does not arrive, go there the usual way
      setTimeout(() => { if (trip.current === mine && location.pathname !== a.pathname) location.href = to; }, 5000);
    };
    const near = (e: Event) => { const a = inside(e); if (a && a.pathname !== location.pathname) router.prefetch(a.pathname); };
    document.addEventListener("click", click);
    document.addEventListener("pointerover", near, { passive: true });
    return () => { document.removeEventListener("click", click); document.removeEventListener("pointerover", near); };
  }, [router]);

  useEffect(() => {
    if (!trip.current || trip.current.from === path) return;
    const s = { k: 0 };
    const t = gsap.to(s, { k: 1, duration: 0.85, delay: 0.12, ease: "power2.inOut", onUpdate: () => draw(1, s.k), onComplete: () => { trip.current = null; draw(0, 1); } });
    return () => { t.kill(); trip.current = null; draw(0, 1); };
  }, [path]);

  return <div ref={ink} className="passage" aria-hidden="true" />;
}
