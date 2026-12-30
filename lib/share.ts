// The card that shows when someone sends a link of the site: the picture is public/share/<name>.jpg (pnpm share). Its title and its line are the ones of the page.
export const share = (name: string, alt: string) => ({
  openGraph: { type: "website" as const, siteName: "Mariana Herrera Tovar", locale: "en_US", url: "./", images: [{ url: `/share/${name}.jpg`, width: 1200, height: 630, alt }] },
  twitter: { card: "summary_large_image" as const },
});
