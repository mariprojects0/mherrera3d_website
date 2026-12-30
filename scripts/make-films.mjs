// Turns Blender PNG renders into the small films of the home page: 60 pictures per second, without background.
// Run: pnpm films            (all of them)
//      pnpm films halo jbl   (only some projects)
// The PNG originals are only read, never changed.
//
// A film without background is made of two halves: the picture on the left, over black, and on the right its transparency in grey.
// lib/player.ts puts them together. The .film file is: 4 bytes with the length of the header, the header (JSON), and the pictures one after the other.
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import sharp from 'sharp';

const RENDERS = process.env.RENDERS || homedir() + '/Documents/Motion_Work/Projects';
const MADE = process.env.MADE || new URL('../../renders', import.meta.url).pathname; // made by blender/coffee.py and blender/halo.py
const BLENDER = process.env.BLENDER || '/Applications/Blender.app/Contents/MacOS/Blender', FILM = new URL('../blender/film.py', import.meta.url).pathname; // its encoder makes the films
const run = promisify(execFile);
const OUT = new URL('../public/seq/', import.meta.url).pathname;
const GAP = 16; // black between the two halves, so they don't stain each other

// frames: [from, to, step] stretches of the render, one picture for every 1/60 of a second. crop: [x, y, width, height] in render pixels.
// It may be bigger than the render: the rest stays empty. size: width on computers. phone: width on phones. then: a second render that goes on where the first one ends.
const CLIPS = {
  // the petals open, and in the same take the camera steps back to the whole necklace
  'halo/story': { dir: 'Halo/60fps/Render/film_9x16_60fps/collar', name: 'collar_', frames: [[872, 979, 1]], crop: [-136, 0, 1368, 1560], size: 1368, phone: 820, quality: 'MEDIUM',
    then: { dir: path.join(MADE, 'halo/pull'), name: '', frames: [[1, 126, 1]], crop: [146, 0, 1368, 1560] } },
  // it turns to show its back, turns again, and the carabiner opens once
  'jbl/turn': { dir: 'JBL/60fps/Render/JBL_film_60fps', name: 'JBL_film_60fps_', frames: [[886, 934, 1], [1098, 1160, 1], [1162, 1194, 2], [1195, 1240, 1]], crop: [120, 540, 840, 1260], size: 840, phone: 600 },
  'coffee/turn': { dir: path.join(MADE, 'coffee/turn'), name: '', frames: [[26, 194, 2]], crop: [180, 420, 720, 1080], size: 720, phone: 540 },
  'coffee/pair': { dir: path.join(MADE, 'coffee/pair'), name: '', frames: [[560, 680, 2]], crop: [0, 380, 1080, 1160], size: 1080, phone: 760 },
  // from the side, the lens slides out and it turns to look at you
  'instax/hey': { dir: 'Instax/60fps/Render/INSTAX_film_60fps', name: 'INSTAX_film_60fps_', frames: [[130, 394, 1]], crop: [110, 620, 1280, 1720], size: 1040, phone: 640 },
};

const even = (n) => Math.round(n / 2) * 2;

/** The part of a render that the film shows. */
async function cut([file, [x, y, width, height]]) {
  const px = sharp(file).ensureAlpha().toColourspace('srgb'), { width: W } = await px.metadata(), left = Math.max(0, x), right = Math.min(W, x + width);
  px.extract({ left, top: y, width: right - left, height });
  return right - left === width ? px : sharp(await px.extend({ left: left - x, right: x + width - right, background: '#0000' }).png({ compressionLevel: 0 }).toBuffer());
}

/** The two halves of one picture, side by side. */
async function halves(render, w, h, out) {
  const px = await (await cut(render)).resize(w, h).raw({ depth: 'uchar' }).toBuffer();
  const W = w * 2 + GAP, both = Buffer.alloc(W * h * 3);
  for (let y = 0, i = 0; y < h; y++) for (let x = 0, o = y * W * 3, g = o + (w + GAP) * 3; x < w; x++, i += 4, o += 3, g += 3) {
    const a = px[i + 3];
    for (let c = 0; c < 3; c++) { both[o + c] = (px[i + c] * a + 127) / 255; both[g + c] = a; }
  }
  await sharp(both, { raw: { width: W, height: h, channels: 3 } }).png({ compressionLevel: 1 }).toFile(out);
}

/** From the MP4 of Blender to our file: the header with what the browser needs, and the pictures one after the other. */
function wrap(mp4, w, h) {
  const inside = (from, to, name) => { for (let p = from; p < to; ) { let n = mp4.readUInt32BE(p), at = p + 8; if (n === 1) { n = Number(mp4.readBigUInt64BE(at)); at += 8; } if (mp4.toString('latin1', p + 4, p + 8) === name) return [at, p + n]; p += n || to; } };
  let box = [0, mp4.length]; for (const name of ['moov', 'trak', 'mdia', 'minf', 'stbl']) box = inside(...box, name);
  const table = (name) => { const b = inside(...box, name); return b && Array.from({ length: Math.floor((b[1] - b[0] - 4) / 4) }, (_, i) => mp4.readUInt32BE(b[0] + 4 + i * 4)); };
  if (table('ctts')) throw new Error('pictures out of order');
  const [entry, end] = inside(...box, 'stsd'), [a, z] = inside(entry + 8 + 86, end, 'avcC'), avcc = mp4.subarray(a, z);
  const [, count, ...sizes] = table('stsz'), [, ...groups] = table('stsc'), [, ...places] = table('stco'), keys = table('stss').slice(1).map((k) => k - 1);
  const pictures = [];
  places.forEach((at, k) => { let g = 0; while (g + 3 < groups.length && groups[g + 3] <= k + 1) g += 3; for (let i = 0; i < groups[g + 1]; i++) { const n = sizes[pictures.length]; pictures.push(mp4.subarray(at, at + n)); at += n; } });
  if (pictures.length !== count) throw new Error('lost pictures');
  const head = Buffer.from(JSON.stringify({ w, h, gap: GAP, codec: 'avc1.' + avcc.subarray(1, 4).toString('hex'), avcc: avcc.toString('base64'), keys, sizes }));
  const n = Buffer.alloc(4); n.writeUInt32LE(head.length);
  return Buffer.concat([n, head, ...pictures]);
}

const only = process.argv.slice(2);
for (const [id, c] of Object.entries(CLIPS).filter(([id]) => !only.length || only.some((o) => id.startsWith(o)))) {
  const renders = [c, c.then ?? []].flat().flatMap(({ dir, name, frames, crop }) => frames.flatMap(([from, to, step]) => Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => [path.resolve(RENDERS, dir, `${name}${String(from + i * step).padStart(4, '0')}.png`), crop])));
  const lost = renders.filter(([file]) => !fs.existsSync(file));
  if (lost.length) throw new Error(`${id}: missing renders ${lost.slice(0, 8).map(([file]) => file)}`);
  fs.mkdirSync(path.join(OUT, id), { recursive: true });
  for (const [set, width, quality] of [['d', c.size, c.quality ?? 'PERC_LOSSLESS'], ['m', c.phone, c.quality ?? 'HIGH']]) {
    const w = even(width), h = even((width * c.crop[3]) / c.crop[2]), dir = fs.mkdtempSync(path.join(tmpdir(), 'film-')), todo = [...renders.entries()];
    await Promise.all([1, 2, 3, 4].map(async () => { for (let j; (j = todo.shift()); ) await halves(j[1], w, h, path.join(dir, `${String(j[0]).padStart(4, '0')}.png`)); }));
    await run(BLENDER, ['-b', '--factory-startup', '-P', FILM, '--', dir, `${dir}/film.mp4`, '60', quality], { maxBuffer: 1e8 });
    const out = wrap(fs.readFileSync(`${dir}/film.mp4`), w, h);
    fs.rmSync(dir, { recursive: true });
    fs.writeFileSync(path.join(OUT, id, `${set}.film`), out);
    // the last picture on its own, for the few browsers that can't open the film
    if (set === 'm') await (await cut(renders.at(-1))).resize(w, h).webp({ quality: 80, alphaQuality: 90 }).toFile(path.join(OUT, id, 'end.webp'));
    console.log(id, set, `${w}x${h}`, renders.length, 'pictures', (out.length / 1e6).toFixed(2), 'MB');
  }
}
