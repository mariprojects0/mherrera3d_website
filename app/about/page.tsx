import type { Metadata } from "next";
import { About } from "@/components/About";
import { Nav } from "@/components/Nav";

export const metadata: Metadata = {
  title: "About",
  description: "I’m Mariana, a 3D motion designer from Colombia, living in Atlanta, Georgia. I like to ask “what if.”",
};
export default function AboutPage() {
  return <main className="alone"><div className="bar"><Nav here="/about/" /></div><About page /></main>;
}
