import type { Brand } from "@/lib/projects";
import { Nav } from "./Nav";

const src = (s: string) => `/work/${s}.webp`;

/** The cover: a photo, or the signs of the brand floating on its color. */
const Cover = ({ c, lazy }: { c: Brand["cover"]; lazy?: boolean }) =>
  "signs" in c
    ? <div className="signs" role={lazy ? undefined : "img"} aria-label={lazy ? undefined : c.alt}>{c.signs.map((s) => <img key={s} src={src(s)} alt="" width={663} height={700} />)}</div>
    : <img className="photo" src={src(c.src)} alt={lazy ? "" : c.alt} loading={lazy ? "lazy" : undefined} />;

/** A branding project: a full cover, a short text, and a wall of pictures. */
export function BrandPage({ brand: b, next }: { brand: Brand; next: Brand }) {
  return (
    <main className={`brand b-${b.slug}`}>
      <div className="bar"><Nav /></div>
      <header className="cover" style={{ background: b.cover.bg, color: b.cover.ink }}>
        <Cover c={b.cover} />
        <div className="title"><h1>{b.name.replace(" x ", "\u00a0x ")}</h1><p>{b.line}</p></div>
      </header>
      <section className="info">
        <dl>{b.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        <div><p className="lead">{b.lead}</p>{b.text.map((t) => <p key={t}>{t}</p>)}</div>
      </section>
      <section className="wall" aria-label="Pictures of the project">
        {b.rows.map(({ tiles, note }, i) => (
          <div key={i} className={`wall-${tiles.length}`}>
            {note && <p>{note}</p>}
            {tiles.map((t) => <figure key={t.src} style={{ flexGrow: +t.shape, aspectRatio: t.shape, background: t.bg }}><img src={src(t.src)} alt={t.alt} loading="lazy" style={{ objectFit: t.fit, padding: t.fit && "9%" }} /></figure>)}
          </div>
        ))}
      </section>
      <a className="after" href={`/work/${next.slug}/`} style={{ background: next.cover.bg, color: next.cover.ink }}>
        <Cover c={next.cover} lazy />
        <span><small>Next project</small>{next.name}</span>
      </a>
      <footer><a href="mailto:marianaherrera2003@gmail.com">marianaherrera2003@gmail.com</a><a href="https://www.instagram.com/mherrera3d/" target="_blank" rel="noopener">Instagram</a><a href="https://www.linkedin.com/in/mariana-herrera-tovar-a6b12626a/" target="_blank" rel="noopener">LinkedIn</a></footer>
    </main>
  );
}
