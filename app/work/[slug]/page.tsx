import type { Metadata } from "next";
import { BrandPage } from "@/components/BrandPage";
import { Viewer } from "@/components/Viewer";
import { brands, scenes } from "@/lib/projects";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => [...scenes, ...brands].map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params, p = [...scenes, ...brands].find((x) => x.slug === slug)!;
  return { title: p.name, description: "lead" in p ? p.lead : p.views.find((v) => v.key === "description")!.text };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params, brand = brands.find((x) => x.slug === slug);
  if (brand) return <BrandPage brand={brand} next={brands.find((x) => x.slug === brand.next)!} />;
  const scene = scenes.find((x) => x.slug === slug)!, next = scenes.find((x) => x.slug === scene.next)!;
  return <Viewer scene={scene} next={{ slug: next.slug, name: next.name }} />;
}
