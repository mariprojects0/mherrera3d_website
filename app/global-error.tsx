"use client";
// The last resort, if a page breaks: our own screen instead of the one of Next. The small line says what failed.
import { Mark } from "@/components/Mark";
import "./globals.css";

export default function Broken({ error }: { error: Error }) {
  return (
    <html lang="en">
      <body>
        <title>Mariana Herrera Tovar</title>
        <main className="broken">
          <Mark />
          <h1>This page didn&rsquo;t load.</h1>
          <p><button type="button" onClick={() => location.reload()}>Try again</button><a href="/">Go home</a></p>
          <small>{error.message.slice(0, 160)}</small>
        </main>
      </body>
    </html>
  );
}
