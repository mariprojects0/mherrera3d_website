/** Runs inside every page, before anything else. When a file of the site does not arrive, because a new version just went up or the browser kept a bad copy, this asks for it again and reloads the page. It waits a little more each time, and stops after four. */
export function retry() {
  const bad = new Set<string>(), waits = [100, 800, 2000, 4000];
  const run = async () => {
    try {
      const [before, when] = (sessionStorage.getItem("retry") ?? "0 0").split(" ").map(Number), turn = Date.now() - when < 60000 ? before : 0;
      if (turn >= waits.length) return;
      await new Promise((r) => setTimeout(r, waits[turn]));
      const files = await Promise.all([...bad].map((url) => fetch(url, { cache: "reload" }).catch(() => null)));
      if (!files.some(Boolean)) return; // without internet there is nothing to reload
      sessionStorage.setItem("retry", `${turn + 1} ${Date.now()}`);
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
