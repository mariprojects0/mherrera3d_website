// Runs on Cloudflare. It serves the videos of the private R2 bucket at /media/<file>. Every other address is a file of "out",
// which Cloudflare sends by itself, so only the ones that do not exist arrive here.
// Safari and iPhones only play a video when the server can send parts of it, so ranges are answered here.

type Found = { key: string; size: number; httpEtag: string; uploaded: Date; range?: { offset?: number; length?: number; suffix?: number }; writeHttpMetadata(h: Headers): void; body?: ReadableStream };
type Env = {
  ASSETS: { fetch(r: Request): Promise<Response> };
  MEDIA: { head(key: string): Promise<Found | null>; get(key: string, o?: { range?: Headers; onlyIf?: Headers }): Promise<Found | null> };
};

const TYPES: Record<string, string> = { mp4: "video/mp4", webm: "video/webm", mov: "video/quicktime" };
const text = (status: number, words: string, headers: Record<string, string> = {}) => new Response(words, { status, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store", ...headers } });

/** One well-formed range, like "bytes=0-99", "bytes=100-" or "bytes=-100". Anything else is ignored and the whole file is sent. */
const single = (range: string | null) => {
  const m = /^bytes=(\d*)-(\d*)$/.exec(range?.trim() ?? "");
  return !!m && !!(m[1] || m[2]) && !(m[1] && m[2] && +m[2] < +m[1]);
};
const outside = (size: number) => text(416, "Range not satisfiable", { "content-range": `bytes */${size}`, "accept-ranges": "bytes" });
const same = (list: string, etag: string) => list.trim() === "*" || list.split(",").some((t) => t.trim().replace(/^W\//, "") === etag);

async function media(request: Request, env: Env): Promise<Response> {
  if (request.method !== "GET" && request.method !== "HEAD") return text(405, "Method not allowed", { allow: "GET, HEAD" });
  let key: string;
  try { key = decodeURIComponent(new URL(request.url).pathname.slice("/media/".length)); } catch { return text(404, "Not found"); }
  if (!key) return text(404, "Not found");

  const describe = (file: Found) => {
    const h = new Headers();
    file.writeHttpMetadata(h);
    const type = TYPES[key.split(".").pop()!.toLowerCase()];
    if (type) h.set("content-type", type);
    h.set("etag", file.httpEtag);
    h.set("last-modified", file.uploaded.toUTCString());
    h.set("accept-ranges", "bytes");
    h.set("cache-control", "public, max-age=86400"); // the names stay the same when a video changes, so browsers ask again after a day
    return h;
  };

  if (request.method === "HEAD") {
    const file = await env.MEDIA.head(key);
    if (!file) return text(404, "Not found");
    const h = describe(file), known = request.headers.get("if-none-match");
    if (known && same(known, file.httpEtag)) return new Response(null, { status: 304, headers: h });
    h.set("content-length", String(file.size));
    return new Response(null, { headers: h });
  }

  let part = single(request.headers.get("range"));
  const only = request.headers.get("if-range");
  if (part && only) { // a part is only good if the file is still the one they have
    const file = await env.MEDIA.head(key);
    part = !!file && only.trim() === file.httpEtag;
  }
  let file: Found | null;
  try {
    file = await env.MEDIA.get(key, { onlyIf: request.headers, ...(part && { range: request.headers }) });
  } catch (e) {
    if (!part || !String((e as Error)?.message).includes("(10039)")) throw e; // 10039: the range is outside the file
    const whole = await env.MEDIA.head(key);
    return whole ? outside(whole.size) : text(404, "Not found");
  }
  if (!file) return text(404, "Not found");
  const h = describe(file);
  if (!file.body) return new Response(null, { status: request.headers.has("if-none-match") || request.headers.has("if-modified-since") ? 304 : 412, headers: h });
  if (!part) { h.set("content-length", String(file.size)); return new Response(file.body, { headers: h }); }
  // the bucket can also answer such a range with the whole file
  const [from, to] = request.headers.get("range")!.trim().slice("bytes=".length).split("-");
  if (from ? +from >= file.size : +to === 0) { await file.body.cancel(); return outside(file.size); }
  const { offset, length, suffix } = file.range ?? {};
  const start = suffix !== undefined ? Math.max(0, file.size - suffix) : offset ?? 0, n = Math.min(length ?? file.size, file.size - start);
  h.set("content-range", `bytes ${start}-${start + n - 1}/${file.size}`);
  h.set("content-length", String(n));
  return new Response(file.body, { status: 206, headers: h });
}

/** Nobody may keep this answer: a file that is missing for a second, while a new version goes up, would stay missing in that browser. */
async function missing(request: Request, env: Env): Promise<Response> {
  const page = await env.ASSETS.fetch(new Request(new URL("/404/", request.url)));
  return new Response(page.body, { status: 404, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
}

export default {
  fetch: (request: Request, env: Env) => (new URL(request.url).pathname.startsWith("/media/") ? media(request, env) : missing(request, env)),
};
