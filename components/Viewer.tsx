"use client";
// A 3D project in one screen: pick a view on the left, see it on the right. Nothing to scroll.
import { useEffect, useRef, useState } from "react";
import { MEDIA } from "@/lib/media";
import type { Scene, View } from "@/lib/projects";
import { Breakdown, Whole } from "./Breakdown";
import { Island } from "./Island";
import { Nav } from "./Nav";

/** letters of the longest word: the big titles shrink until it fits */
const longest = (s: string) => Math.max(...s.split(" ").map((w) => w.length));

function Screen({ scene: { slug, name, line, cover, hero }, view, on }: { scene: Scene; view: View; on: boolean }) {
  const video = useRef<HTMLVideoElement>(null);
  const silent = "video" in view && !view.video.sound;
  // leaving a view stops its video; the silent ones start again when they come back
  useEffect(() => { const v = video.current; if (!v) return; if (!on) v.pause(); else if (silent) v.play().catch(() => {}); }, [on, silent]);
  if ("parts" in view) return <Breakdown slug={slug} name={name} on={on} {...view.parts} />;
  if ("stills" in view) return <Island slug={slug} stills={view.stills} on={on} whole={!!cover} />;
  if ("story" in view) return (
    <article className="story">
      <header>{cover ?? hero ? <img src={cover ?? hero} alt="" className={hero || cover?.includes("/cover-") ? "all" : undefined} /> : <Whole slug={slug} />}<h2 style={{ "--word": longest(line) } as React.CSSProperties}>{line}</h2></header>
      <div>{view.story.more.map((p) => <p key={p}>{p}</p>)}</div>
      <dl>{view.story.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
    </article>
  );
  if ("video" in view) {
    const { file, poster, sound, w, h } = view.video;
    return <video ref={video} src={`${MEDIA}/${file}`} poster={poster} width={w} height={h} style={{ aspectRatio: `${w} / ${h}`, "--shape": w / h } as React.CSSProperties} controls playsInline preload={on ? "metadata" : "none"} {...(!sound && { muted: true, loop: true, autoPlay: on })} aria-label={view.title} />;
  }
  const { src, alt, w, h, full } = view.image;
  const img = <img src={src} alt={alt} width={w} height={h} />;
  return full ? <a className="sheetlink" href={full} target="_blank" rel="noopener" aria-label={`${alt}. Open full size`}>{img}</a> : img;
}

export function Viewer({ scene, next }: { scene: Scene; next: { slug: string; name: string } }) {
  const [now, setNow] = useState(0), [seen, setSeen] = useState([0]);
  const list = useRef<HTMLUListElement>(null);
  const n = scene.views.length;
  const show = (i: number) => { const k = (i + n) % n; setNow(k); setSeen((s) => (s.includes(k) ? s : [...s, k])); history.replaceState(null, "", `#${scene.views[k].key}`); };

  const move = useRef((_: number) => {});
  move.current = (step) => show(now + step);

  useEffect(() => {
    const i = scene.views.findIndex((v) => "#" + v.key === location.hash);
    if (i > 0) show(i);
    const key = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("video")) return;
      const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (step) { e.preventDefault(); move.current(step); }
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, []);
  // on phones the views are a strip: keep the chosen one in sight
  useEffect(() => { const li = list.current?.children[now] as HTMLElement | undefined; if (li && list.current!.scrollWidth > list.current!.clientWidth) list.current!.scrollTo({ left: li.offsetLeft - 20, behavior: "smooth" }); }, [now]);

  const view = scene.views[now];
  return (
    <main className={`viewer v-${scene.slug}${scene.tint ? " fits" : ""}`} style={scene.tint ? ({ "--word": longest(scene.name), "--bg": scene.tint, "--card": `color-mix(in srgb, ${scene.tint}, #fff 13%)` } as React.CSSProperties) : undefined}>
      <div className="bar"><Nav /></div>
      <div className="side">
        <h1>{scene.name}</h1>
        <p className="line">{scene.line}</p>
        <ul ref={list}>
          {scene.views.map((v, i) => (
            <li key={v.key} data-on={i === now} data-short={!v.text || undefined}>
              <button type="button" aria-expanded={i === now} aria-controls="text" onClick={() => show(i)}><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" /><path d="M12 7.5v9M7.5 12h9" /></svg>{v.title}</button>
              {v.text && <div className="more"><p>{v.text}</p></div>}
            </li>
          ))}
        </ul>
        <p className="under" id="text" aria-live="polite" hidden={!scene.views.some((v) => v.text)}>{view.text}</p>
        <div className="foot">
          <div className="arrows">
            <button type="button" aria-label="Previous view" onClick={() => show(now - 1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 15 6-6 6 6" /></svg></button>
            <button type="button" aria-label="Next view" onClick={() => show(now + 1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg></button>
          </div>
          <a href={`/work/${next.slug}/`}>Next: {next.name}</a>
        </div>
      </div>
      <div className="screen">
        {scene.views.map((v, i) => seen.includes(i) && <div key={v.key} className="shot" data-on={i === now} aria-hidden={i !== now} inert={i !== now}><Screen scene={scene} view={v} on={i === now} /></div>)}
      </div>
    </main>
  );
}
