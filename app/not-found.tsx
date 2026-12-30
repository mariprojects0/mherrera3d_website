import type { Metadata } from "next";
import { Mark } from "@/components/Mark";

// Shows when someone opens an address that does not exist
export const metadata: Metadata = { title: "Page not found" };
export default function NotFound() {
  return (
    <main className="lost">
      <Mark />
      <h1>This page flew away.</h1>
      <a href="/">Go home</a>
    </main>
  );
}
