import type { Metadata } from "next";
import { Shelf } from "@/components/Shelf";
import { kinds, slug, type Kind } from "@/lib/works";

type Props = { params: Promise<{ kind: string }> };
const find = async ({ params }: Props) => { const { kind } = await params; return kinds.find((k) => slug(k) === kind)!; };
export const dynamicParams = false;
export const generateStaticParams = () => kinds.map((k) => ({ kind: slug(k) }));
/** the line under the name in Google */
const lines: Record<Kind, string> = {
  Motion: "Product films, logo animations and title sequences by Mariana Herrera Tovar, a 3D motion designer in Atlanta.",
  "3D Art": "Characters, props and scenes in 3D by Mariana Herrera Tovar.",
  Branding: "Branding, packaging and merch by Mariana Herrera Tovar, for Gino’s and Más x Menos.",
};
export const generateMetadata = async (p: Props): Promise<Metadata> => { const kind = await find(p); return { title: kind, description: lines[kind] }; };
export default async function KindPage(p: Props) { return <Shelf kind={await find(p)} />; }
