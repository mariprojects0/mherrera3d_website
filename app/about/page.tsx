import type { Metadata } from "next";
import { About } from "@/components/About";
import { Nav } from "@/components/Nav";

export const metadata: Metadata = { title: "About" };
export default function AboutPage() {
  return <main className="alone"><div className="bar"><Nav here="/about/" /></div><About page /></main>;
}
