// Makes the pictures of the project pages that came from the previous site: stills of the island, boards and video covers.
// Run: pnpm pages           (all)
//      pnpm pages chance    (only some projects)
// Where the final 60 fps render exists it is used; the rest are the original pictures, kept in source-images/pages. Originals are only read.
import { homedir } from 'node:os';
import fs from 'node:fs';
import sharp from 'sharp';

const DOCS = process.env.DOCS || homedir() + '/Documents', P = `${DOCS}/Motion_Work/Projects`, W = `${DOCS}/mherrera3d_website`;
const HERE = new URL('../source-images/pages/', import.meta.url).pathname, OUT = new URL('../public/work/', import.meta.url).pathname, JSON_FILE = new URL('../lib/stills.json', import.meta.url);
const only = process.argv.slice(2);
sharp.concurrency(2);

/** A frame of a 60 fps render */
const r = (project, shot, n, name = shot) => `${P}/${project}/60fps/Render/${shot}/${name}_${String(n).padStart(4, '0')}.png`;
const nf = (n, ...layers) => layers.map((l) => r('North_Face', `NF_${l}_60fps`, n));
const cor = 'elcoronelnotienequienleescriba__', w = (s) => HERE + s;

// name: [file or layers, { light, dark: colors behind a transparent render, crop: [x, y, w, h] as fractions }]
const STILLS = {
  northface: { pieces: [nf(300, 'background', 'logo')], logo: [w('thenorthface__1a7629.png')], detail: [w('thenorthface__61c135.png')], full: [nf(440, 'background', 'logo', 'text')] },
  chance: { spray: [r('Chanel', 'scene1_16x9_60fps', 300, 'scene1')], cap: [w('takeyourchance__988a07.png')], purple: [r('Chanel', 'scene2_16x9_60fps', 150, 'scene2')], green: [r('Chanel', 'scene2_16x9_60fps', 270, 'scene2')], pink: [r('Chanel', 'scene2_16x9_60fps', 392, 'scene2')], three: [r('Chanel', 'scene3_16x9_60fps', 340, 'scene3')] },
  flaregun: { side: [`${W}/Props/FlareGun/render1_Rendercam_backgroundon.png`], barrel: [`${W}/Props/FlareGun/closeup1_backgroundon.png`], grip: [`${W}/Props/FlareGun/closeup2_backgroundon.png`], wire: [w('flaregun__d060c5.jpg')] },
  spionen: { mic: [r('Spionen', 'SPIONEN_SHOT02_60fps', 80)], mirror: [r('Spionen', 'SPIONEN_SHOT03_60fps', 80)], coat: [w('spionen-coat.png')], pearls: [r('Spionen', 'SPIONEN_SHOT07_60fps', 80), { light: '#3a0d0f', dark: '#0d0304' }], lipstick: [r('Spionen', 'SPIONEN_SHOT08_60fps', 80), { light: '#3a0d0f', dark: '#0d0304' }], perfume: [r('Spionen', 'SPIONEN_SHOT09_60fps', 80), { light: '#3a0d0f', dark: '#0d0304' }], roses: [r('Spionen', 'SPIONEN_SHOT10_60fps', 80)] },
  pirate: { all: [`${W}/Props/piratescene/renderwebsiter001.png`], barrels: [`${W}/Props/piratescene/renderwebsiter.003.png`], tap: [`${W}/Props/piratescene/barrel_closeup.png`], sword: [`${W}/Props/piratescene/props_closeup.png`] },
  filomena: { table: [w('filomena__e87643.jpg')], cake: [w('filomena__3ca83d.jpg')], open: [w('filomena__1a2e4b.jpg')], fold: [w('filomena__7a25dc.jpg')], pin: [w('filomena__a28a5e.jpg')] },
  scientist: { face: [w('madscientist__91f70f.jpg')], profile: [w('madscientist__09037a.jpg')], front: [w('madscientist__5392a1.png')], back: [w('madscientist__61debc.jpg')], syringe: [w('madscientist__872fb0.jpg')] },
  gemstone: { full: [w('gemstonebreaker__bfe9cb.jpg')], gem: [`${W}/Props/GemStoneBreaker/CloseUp/Closeup.png`], handle: [`${W}/Props/GemStoneBreaker/CloseUp/closup2_rendercam2.png`], wire: [w('gemstonebreaker__484fb9.jpg')] },
  tiffany: { title: [w('tiffanyco__2707c1.jpg')], necklace: [w('tiffanyco__d1c6dc.jpg')], stone: [r('Tiffany', 'TIF_shot3_60fps', 92), { light: '#0f6f73', dark: '#062a35' }], gems: [r('Tiffany', 'TIF_shot5_60fps', 120), { light: '#0f6f73', dark: '#062a35' }], door: [w('tiffanyco__0f5734.jpg')], garden: [w('tiffanyco__e311a2.jpg')] },
  coronel: { typewriter: [w(cor + '5f4a59.png')], pages: [w(cor + '8ce033.png')], feathers: [w(cor + '529b46.png')], title: [r('El_Coronel', 'CORONEL_title_60fps', 400)] },
  vintage: { player: [`${W}/Props/Vintagescene/Record_final.png`], all: [`${W}/Props/Vintagescene/all_finalrender.png`], stand: [w('vintagescene__1cd99c.png')] },
  logos: { xbox: [w('logos-xbox.png')], lockheed: [w('logos-lockheed.png')] },
  island: { wide: [w('desertedisland__466d7e.png')], cabin: [`${W}/Environments/island/closeup1png_rendercam3.png`, { light: '#4d5660', dark: '#343b44' }], grass: [`${W}/Environments/island/closeup2_rendercam3.png`, { light: '#4d5660', dark: '#343b44' }] },
  experiments: { cubes: [w('cubeworld__225f23.jpg')], glass: [w('cubeworld__d1e7fd.png')], scifi: [w('cubeworld__69ce55.png')], 'grey-cubes': [w('cubeworld__d471c8.png')], 'grey-glass': [w('cubeworld__6e3c8c.png'), { crop: [0.036, 0.04, 0.93, 0.88] }], 'grey-scifi': [w('cubeworld__a84df0.jpg')] },
};
// whole pictures, shown at any size: storyboards, moodboards and covers
const PICTURES = {
  northface: { viewport: 'northface-viewport.png', storyboard: 'thenorthface__0a8904.jpg', moodboard: 'thenorthface__e647ad.jpg' },
  chance: { viewport: 'chance-viewport.png', storyboard: 'takeyourchance__e29f6e.png', moodboard: 'takeyourchance__5ad561.png' },
  spionen: { storyboard: 'spionen__42c6f2.jpeg', moodboard: 'spionen__528552.png' },
  filomena: { viewport: 'filomena-viewport.png', storyboard: 'filomena__9bcde3.png' },
  scientist: { sketch: 'madscientist__0b82e2.jpg' },
  tiffany: { moodboard: 'tiffanyco__b46805.png' },
  coronel: { logos: `${cor}6768e7.jpg` },
  vintage: { shot: 'vintage-shot.png' },
  experiments: { 'clip-cubes': 'clip-cubes.png', 'clip-glass': 'clip-glass.png', 'clip-scifi': 'clip-scifi.png' },
  logos: { 'storyboard-xbox': 'logoanimations__196aab.png', 'storyboard-lockheed': 'logoanimations__28bcf8.png' },
};

const sizes = JSON.parse(fs.readFileSync(JSON_FILE));
const want = (g) => !only.length || only.includes(g);
const jobs = [];
for (const [g, list] of Object.entries(STILLS)) if (want(g)) { sizes[g] = {}; for (const [n, [file, o = {}]] of Object.entries(list)) jobs.push(async () => {
  const [first, ...over] = [file].flat();
  let im = sharp(await sharp(first).composite(over.map((input) => ({ input }))).png({ compressionLevel: 1 }).toBuffer());
  const m = await im.metadata(), [x, y, cw, ch] = o.crop ?? [0, 0, 1, 1], box = { left: Math.round(x * m.width), top: Math.round(y * m.height), width: Math.round(cw * m.width), height: Math.round(ch * m.height) };
  im = im.extract(box);
  const k = Math.min(1, 1920 / Math.max(box.width, box.height)), W2 = Math.round(box.width * k), H2 = Math.round(box.height * k);
  let out = await im.resize(W2, H2).png({ compressionLevel: 1 }).toBuffer();
  if (o.light) out = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W2}" height="${H2}"><defs><radialGradient id="g" cx=".5" cy=".46" r=".72"><stop offset="0" stop-color="${o.light}"/><stop offset="1" stop-color="${o.dark}"/></radialGradient></defs><rect width="100%" height="100%" fill="url(#g)"/></svg>`)).composite([{ input: out }]).png({ compressionLevel: 1 }).toBuffer();
  fs.mkdirSync(`${OUT}${g}`, { recursive: true });
  await sharp(out).flatten({ background: '#000' }).webp({ quality: 88, effort: 5, smartSubsample: true }).toFile(`${OUT}${g}/still-${n}.webp`);
  await sharp(out).flatten({ background: '#000' }).resize(160, 160, { fit: 'cover' }).webp({ quality: 84 }).toFile(`${OUT}${g}/still-${n}-s.webp`);
  sizes[g][n] = [W2, H2];
}); }
for (const [g, list] of Object.entries(PICTURES)) if (want(g)) for (const [n, file] of Object.entries(list)) jobs.push(async () => {
  fs.mkdirSync(`${OUT}${g}`, { recursive: true });
  const i = await sharp(HERE + file).rotate().resize({ width: 2200, withoutEnlargement: true }).flatten({ background: '#fff' }).webp({ quality: 84, effort: 5 }).toFile(`${OUT}${g}/${n}.webp`);
  (sizes[g] ??= {})[n] = [i.width, i.height];
});
// Pictures beside the description that are shown whole: the coat without the credit, the complete title, and the two logos
const cut = async (g, n, file, [x, y, cw, ch]) => { const m = await sharp(file).metadata(); await sharp(file).extract({ left: Math.round(x * m.width), top: Math.round(y * m.height), width: Math.round(cw * m.width), height: Math.round(ch * m.height) }).webp({ quality: 88, effort: 5 }).toFile(`${OUT}${g}/cover-${n}.webp`); };
if (want('spionen')) jobs.push(() => cut('spionen', 'coat', w('spionen-coat.png'), [0.312, 0.1, 0.375, 0.9]));
if (want('coronel')) jobs.push(() => cut('coronel', 'title', r('El_Coronel', 'CORONEL_title_60fps', 400), [0.1, 0.06, 0.5, 0.74]));
if (want('logos')) jobs.push(async () => {
  const two = await Promise.all(['xbox', 'lockheed'].map((n) => sharp(w(`logos-${n}.png`)).resize(1200, 675, { fit: 'cover' }).toBuffer()));
  await sharp({ create: { width: 1200, height: 1350, channels: 3, background: '#000' } }).composite([{ input: two[0], left: 0, top: 0 }, { input: two[1], left: 0, top: 675 }]).webp({ quality: 88, effort: 5 }).toFile(`${OUT}logos/cover-both.webp`);
});
await Promise.all(Array.from({ length: 5 }, async () => { while (jobs.length) await jobs.shift()(); }));
// the same order as above, whatever finished first
for (const g of Object.keys(STILLS)) sizes[g] = Object.fromEntries([...Object.keys(STILLS[g]), ...Object.keys(PICTURES[g] ?? {})].filter((n) => sizes[g]?.[n]).map((n) => [n, sizes[g][n]]));
fs.writeFileSync(JSON_FILE, JSON.stringify(sizes, null, 1));
