import type { Metadata } from "next";
import { Shelf } from "@/components/Shelf";
import { kinds, slug } from "@/lib/works";

type Props = { params: Promise<{ kind: string }> };
const find = async ({ params }: Props) => { const { kind } = await params; return kinds.find((k) => slug(k) === kind)!; };
export const dynamicParams = false;
export const generateStaticParams = () => kinds.map((k) => ({ kind: slug(k) }));
export const generateMetadata = async (p: Props): Promise<Metadata> => ({ title: await find(p) });
export default async function KindPage(p: Props) { return <Shelf kind={await find(p)} />; }
