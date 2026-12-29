"use client";
// The name and the menu. Every word of the menu is its own page.
// On phones the words do not fit beside the name, so they wait behind a "Menu" button, and the black wings bring them up.
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { kinds, slug } from "@/lib/works";
import { wingHeight, wings } from "@/lib/wipe";
import { Mark } from "./Mark";

const pages = [["/work/", "Work"], ...kinds.map((k) => [`/${slug(k)}/`, k]), ["/about/", "About"]];

export function Nav({ here, onHome }: { here?: string; onHome?: (e: React.MouseEvent) => void }) {
  const sheet = useRef<HTMLDialogElement>(null), up = useRef({ k: 0 }), path = usePathname();
  const [open, setOpen] = useState(false), [gone, setGone] = useState("");

  // the wings go from the bottom of the screen (k = 0) to over the top (k = 1), or back
  const fly = (to: 0 | 1, after?: () => void) => {
    const w = innerWidth, h = innerHeight, lift = wingHeight(w, h) * 1.16, s = up.current;
    const draw = () => { sheet.current!.style.clipPath = s.k < 1 ? `path("${wings(h + lift - s.k * (h + lift + 12), w, h, 0.14 * Math.cos(s.k * Math.PI * 1.4))}")` : "none"; };
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    draw();
    gsap.to(s, { k: to, duration: calm ? 0 : to ? 0.75 : 0.5, ease: "power2.inOut", overwrite: true, onUpdate: draw, onComplete: after });
  };
  const show = () => { if (!sheet.current!.open) sheet.current!.showModal(); setOpen(true); fly(1); };
  const hide = () => { setOpen(false); fly(0, () => sheet.current?.close()); };
  useEffect(() => () => { gsap.killTweensOf(up.current); }, []);

  // another page opens under the menu, which leaves with the page it belongs to; this page just comes back
  const pick = (e: React.MouseEvent<HTMLAnchorElement>) => { if (e.currentTarget.pathname === path) hide(); else if (!e.metaKey && !e.ctrlKey) setGone(e.currentTarget.pathname); };

  const link = ([to, name]: string[]) => <a key={to} href={to} aria-current={here === to ? "page" : undefined}>{name}</a>;
  return (
    <>
      <a className="me" href="/" aria-label="Mariana Herrera Tovar, home" onClick={onHome}><Mark /><span>Mariana Herrera Tovar</span></a>
      <nav aria-label="Main">{pages.map(link)}</nav>
      <button type="button" className="pill" aria-haspopup="dialog" aria-expanded={open} onClick={show}>Menu</button>
      <dialog ref={sheet} className="sheet" aria-label="Menu" data-open={open} data-gone={!!gone} onCancel={(e) => { e.preventDefault(); hide(); }}>
        <div>
          <a className="me" href="/" aria-label="Mariana Herrera Tovar, home" onClick={(e) => { pick(e); onHome?.(e); }}><Mark /><span>Mariana Herrera Tovar</span></a>
          <button type="button" className="pill" autoFocus onClick={hide}>Close</button>
        </div>
        <ul>{pages.map(([to, name]) => <li key={to} data-chosen={gone === to}><a href={to} aria-current={here === to ? "page" : undefined} onClick={pick}>{name}</a></li>)}</ul>
        <p><a href="mailto:marianaherrera2003@gmail.com">Email</a><a href="https://www.instagram.com/mherrera3d/" target="_blank" rel="noopener">Instagram</a><a href="https://www.linkedin.com/in/mariana-herrera-tovar-a6b12626a/" target="_blank" rel="noopener">LinkedIn</a></p>
      </dialog>
    </>
  );
}
