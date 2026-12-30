import type { Metadata } from "next";
import { Nav } from "@/components/Nav";
import { Rows } from "@/components/Rows";
import { kinds, slug } from "@/lib/works";

export const metadata: Metadata = {
  title: "Work",
  description: "All the work of Mariana Herrera Tovar: product films, logo animations, title sequences, 3D scenes and branding.",
};
export default function WorkPage() {
  return (
    <main className="allpage">
      <div className="bar"><Nav here="/work/" /></div>
      <div className="head"><h1>All work</h1><p>{kinds.map((k) => <a key={k} href={`/${slug(k)}/`}>{k}</a>)}</p></div>
      <Rows wheel />
    </main>
  );
}
