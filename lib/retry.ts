/** Runs inside every page, before anything else. When a file of the site does not arrive, or the browser kept a bad copy of it, this asks for it again and reloads the page, at most once every 15 seconds. */
export function retry() {
  const bad = new Set<string>(), wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
  const run = async () => {
    try {
      if (Date.now() - Number(sessionStorage.getItem("retry")) < 15000) return;
      let there = false;
      for (const ms of [200, 1200, 3000]) {
        await wait(ms);
        const files = await Promise.all([...bad].map((url) => fetch(url, { cache: "reload" }).catch(() => null)));
        there = files.some(Boolean); // without internet there is nothing to reload
        if (files.every((f) => f?.ok)) break;
      }
      if (!there) return;
      sessionStorage.setItem("retry", String(Date.now()));
      const { to } = document.documentElement.dataset; // Passage writes here the page the visitor was going to
      if (to) location.href = to; else location.reload();
    } catch {}
  };
  addEventListener("error", (e) => {
    const at = e.target as (HTMLScriptElement & HTMLLinkElement) | null, url = at?.src || at?.href;
    if (typeof url !== "string" || !url.includes("/_next/static/")) return;
    if (bad.size === 0) run();
    bad.add(url);
  }, true);
}
