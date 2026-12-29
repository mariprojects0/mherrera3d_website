// Turns Blender PNG renders into light WebP sequences that the scroll can play.
// Run: pnpm sequences            (all of them)
//      pnpm sequences halo       (one project)
// The PNG originals are only read, never changed.
import { homedir } from 'node:os';
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const RENDERS = process.env.RENDERS || homedir() + '/Documents/Motion_Work/Projects';
const OUT = new URL('../public/seq/', import.meta.url).pathname;

const TINS = new URL('../../renders/coffee', import.meta.url).pathname; // made by blender/coffee.py

// frames: [from, to, step] stretches of the render. crop: [x, y, width, height] in render pixels.
// size: output width on desktop. phone: output width on phones.
const CLIPS = {
  'halo/rock': { dir: 'Halo/60fps/Render/rock', name: 'HALO_rock_', frames: [[118, 178, 2]], crop: [320, 0, 1280, 1080], size: 1280, phone: 640, q: 74 },
  'halo/burst': { dir: 'Halo/60fps/Render/burst', name: 'HALO_burst_', frames: [[178, 272, 2]], crop: [0, 0, 1920, 1080], size: 1600, phone: 900, q: 68 },
  'halo/bloom': { dir: 'Halo/60fps/Render/film_9x16_60fps/collar', name: 'collar_', frames: [[872, 992, 2]], crop: [0, 0, 1080, 1560], size: 1080, phone: 640, q: 78 },
  'halo/necklace': { dir: 'Halo/60fps/Render/necklace', name: 'HALO_necklace_', frames: [[1365, 1460, 1]], crop: [380, 0, 1160, 1080], size: 1160, phone: 720, q: 78 },
  // it turns to show its back, turns again, and the carabiner opens once
  'jbl/turn': { dir: 'JBL/60fps/Render/JBL_film_60fps', name: 'JBL_film_60fps_', frames: [[892, 926, 1], [1098, 1140, 1], [1142, 1200, 2], [1206, 1368, 6]], crop: [120, 540, 840, 1260], size: 800, phone: 460, q: 68 },
  'coffee/turn': { dir: `${TINS}/turn`, name: '', frames: [[26, 194, 4]], crop: [180, 420, 720, 1080], size: 720, phone: 480, q: 84 },
  'coffee/pair': { dir: `${TINS}/pair`, name: '', frames: [[560, 720, 4]], crop: [0, 380, 1080, 1160], size: 1080, phone: 640, q: 84 },
  // from the side, the lens slides out and it turns to look at you
  'instax/wake': { dir: 'Instax/60fps/Render/INSTAX_film_60fps', name: 'INSTAX_film_60fps_', frames: [[124, 246, 2]], crop: [110, 620, 1280, 1720], size: 1000, phone: 520, q: 78 },
  'instax/hey': { dir: 'Instax/60fps/Render/INSTAX_film_60fps', name: 'INSTAX_film_60fps_', frames: [[248, 400, 2]], crop: [110, 620, 1280, 1720], size: 1000, phone: 520, q: 78 },
};

const only = process.argv.slice(2);
const shard = Number(process.env.SHARD || 0), shards = Number(process.env.SHARDS || 1);
sharp.concurrency(2);

const jobs = [];
const manifest = {};
for (const [id, c] of Object.entries(CLIPS)) {
  const h = (w) => Math.round((w * c.crop[3]) / c.crop[2]);
  const frames = [];
  for (const [from, to, step] of c.frames) for (let f = from; f <= to; f += step) frames.push(f);
  manifest[id] = { frames: frames.length, w: c.size, h: h(c.size) };
  if (only.length && !only.some((o) => id.startsWith(o))) continue;
  frames.forEach((f, i) => jobs.push({ id, c, f, i, h }));
}

const mine = jobs.filter((_, k) => k % shards === shard);
const work = async () => {
  for (let j; (j = mine.shift()); ) {
    const { id, c, f, i, h } = j;
    const src = path.resolve(RENDERS, c.dir, `${c.name}${String(f).padStart(4, '0')}.png`);
    const [left, top, width, height] = c.crop;
    const cut = await sharp(src).extract({ left, top, width, height }).toBuffer();
    const sizes = [['d', c.size], ...(i % 2 === 0 ? [['m', c.phone]] : [])]; // phones get every other frame
    for (const [set, w] of sizes) {
      const dir = path.join(OUT, id, set);
      fs.mkdirSync(dir, { recursive: true });
      const n = set === 'm' ? i / 2 : i;
      await sharp(cut).resize(w, h(w)).webp({ quality: c.q - (set === 'm' ? 6 : 0), alphaQuality: 90, effort: 5 })
        .toFile(path.join(dir, `${String(n).padStart(3, '0')}.webp`));
    }
  }
};
await Promise.all([work(), work()]);
if (shard === 0) fs.writeFileSync(new URL('../lib/sequences.json', import.meta.url), JSON.stringify(manifest, null, 2) + '\n');
