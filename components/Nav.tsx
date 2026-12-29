import { kinds, slug } from "@/lib/works";
import { Mark } from "./Mark";

/** The name and the menu. Every word of the menu is its own page. */
export function Nav({ here, onHome }: { here?: string; onHome?: (e: React.MouseEvent) => void }) {
  const link = (path: string, name: string, wide = false) => <a href={path} className={wide ? "wide" : undefined} aria-current={here === path ? "page" : undefined}>{name}</a>;
  return (
    <>
      <a className="me" href="/" aria-label="Mariana Herrera Tovar, home" onClick={onHome}><Mark /><span>Mariana Herrera Tovar</span></a>
      <nav aria-label="Main">
        {link("/work/", "Work")}
        {kinds.map((k) => <span key={k} className="wide">{link(`/${slug(k)}/`, k)}</span>)}
        {link("/about/", "About")}
      </nav>
    </>
  );
}
