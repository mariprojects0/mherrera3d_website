// Static export: the finished site is plain files in "out", so any host can serve it.
import { createHash } from "node:crypto";
import fs from "node:fs";

// Browsers keep the pictures of the home page and the logo for a month (public/_headers). This mark goes in their addresses and changes with the files, so a new version is always asked for.
const files = (at) => fs.readdirSync(at, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => `${f.parentPath}/${f.name}`).sort();
const mark = createHash("md5");
for (const f of [...files("public/seq"), "public/logo/logo_3d.glb"]) mark.update(fs.readFileSync(f));

export default { output: "export", trailingSlash: true, devIndicators: false, images: { unoptimized: true }, env: { MARK: mark.digest("hex").slice(0, 8) } };
