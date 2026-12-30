// Makes every still picture of the site: the cards of the moving rows and the images of the project pages.
// Run: pnpm thumbs              (all)
//      pnpm thumbs cards ginos  (only some groups: cards, halo, instax, jbl, coffee, stills, ginos, masxmenos, breakdown)
// Originals are only read, never changed. Gino's files come in a zip: unzip it and say where with GINOS=/folder.
import { homedir } from 'node:os';
import fs from 'node:fs';
import sharp from 'sharp';

const DOCS = process.env.DOCS || homedir() + '/Documents';
const M = `${DOCS}/Motion_Work/Projects`, OLD = `${DOCS}/mherrera3d_website`, MXM = `${DOCS}/COMPRESS/Masxmenos`;
const GINOS = process.env.GINOS || `${DOCS}/COMPRESS/GIno's `;
const HERE = new URL('../source-images/', import.meta.url).pathname;
const OUT = new URL('../public/work/', import.meta.url).pathname;
const only = process.argv.slice(2), want = (g) => !only.length || only.includes(g);
sharp.concurrency(3);

/** One picture. crop is [x, y, w, h] as fractions. A transparent original is laid on `bg`. grow: a wide picture gets more of its own background above and below, so nothing is cut at the sides. */
async function pic(name, src, { w, h, q = 80, crop, bg, fit = 'cover', pad = 0, trim, grow } = {}) {
  if (!fs.existsSync(src)) return console.log('missing', src);
  let im = sharp(src, { limitInputPixels: false }).rotate();
  if (trim) im = sharp(await im.trim().toBuffer(), { limitInputPixels: false });
  if (crop) {
    const m = await im.metadata();
    im = sharp(await im.extract({ left: Math.round(crop[0] * m.width), top: Math.round(crop[1] * m.height), width: Math.round(crop[2] * m.width), height: Math.round(crop[3] * m.height) }).toBuffer());
  }
  if (grow) {
    const { data, info } = await im.toBuffer({ resolveWithObject: true }), more = Math.max(0, Math.round(((info.width * h) / w - info.height) / 2));
    im = sharp(await sharp(data).extend({ top: more, bottom: more, extendWith: 'mirror' }).toBuffer());
  }
  const none = { r: 0, g: 0, b: 0, alpha: 0 };
  im = sharp(await im.resize({ width: w - pad * 2, height: h && h - pad * 2, fit, background: none, withoutEnlargement: !h }).png({ compressionLevel: 1 }).toBuffer());
  if (pad) im = sharp(await im.extend({ top: pad, bottom: pad, left: pad, right: pad, background: none }).png({ compressionLevel: 1 }).toBuffer());
  if (bg) im = im.flatten({ background: bg });
  fs.mkdirSync(`${OUT}${name}`.replace(/\/[^/]*$/, ''), { recursive: true });
  await im.webp({ quality: q, alphaQuality: 92, effort: 5 }).toFile(`${OUT}${name}.webp`);
}
const all = (list) => Promise.all(list);
const card = (id, src, bg = '#000', crop, more) => pic(id, src, { w: 1620, h: 1080, bg, crop, q: 80, ...more });

/** The three hand-cut symbols of Más x Menos on a flat color: [x, y, width] of each one. */
async function tiles(name, w, h, bg, spots) {
  const files = ['+simbolo', 'Xsimbolo', '-simbolo'];
  const layers = await all(files.map(async (f, i) => ({ input: await sharp(`${MXM}/LOGO/${f}.png`).resize({ width: spots[i][2] }).toBuffer(), left: spots[i][0], top: spots[i][1] })));
  await sharp({ create: { width: w, height: h, channels: 3, background: bg } }).composite(layers).webp({ quality: 88 }).toFile(`${OUT}${name}.webp`);
}

if (want('cards')) await all([
  card('instax', `${M}/Instax/60fps/Render/INSTAX_heyyou_16x9_60fps/INSTAX_heyyou_16x9_60fps_0313.png`, '#c9b8f5'),
  card('halo', `${M}/Halo/Website/Stills/JPG/halo-01-pendant.jpg`, '#04382a', [0, 0.3, 1, 0.4]),
  card('jbl', `${M}/JBL/60fps/Render/JBL_7W_16x9_60fps/JBL_7W_16x9_60fps_0766.png`, '#ff5a1f'),
  card('spionen', `${M}/Spionen/60fps/Render/SPIONEN_SHOT03_60fps/SPIONEN_SHOT03_60fps_0092.png`, '#000', [0.2, 0.3, 0.6, 0.7]),
  card('tiffany', `${M}/Tiffany/60fps/Render/TIF_shot3_60fps/TIF_shot3_60fps_0092.png`, '#81d8d0'),
  card('chance', `${M}/Chanel/60fps/Render/scene2_16x9_60fps/scene2_0270.png`),
  card('coffee', `${M}/Owl_Coffee/60fps/Render/OWL_row_16x9_60fps/OWL_row_16x9_60fps_0408.png`),
  card('coronel', `${M}/El_Coronel/60fps/Render/CORONEL_title_60fps/CORONEL_title_60fps_0339.png`),
  card('filomena', `${M}/Filomena/60fps/Render/FILOMENA_film_60fps/FILOMENA_film_60fps_0292.png`, '#000', [0, 0.07, 1, 2 / 3]),
  card('northface', `${HERE}northface.png`, '#000', [0, 0.18, 1, 0.64]),
  card('logos', `${HERE}logos.png`),
  card('experiments', `${HERE}pages/clip-scifi.png`, '#000', [0, 0.01, 1, 0.98], { grow: true }), // the frame has a thin black edge
]).then(() => all([
  card('ginos', `${GINOS}/bags/pngs/bagset1.png`, '#fdf6e0'),
  tiles('masxmenos', 1620, 1080, '#46758a', [[235, 372, 340], [640, 345, 340], [1045, 362, 340]]),
  card('flaregun', `${OLD}/Props/FlareGun/beauty/beauty_Rendercam_00059.png`, '#f3c33c', [0.2, 0.12, 0.6, 0.76]),
  card('gemstone', `${OLD}/Props/GemStoneBreaker/CloseUp/Closeup.png`, '#8a8577'),
  card('pirate', `${OLD}/Props/piratescene/Beauty/beauty_00059.png`, '#1f4e5a', [0.22, 0, 0.7, 0.95]),
  card('vintage', `${OLD}/Props/Vintagescene/Dahlia/Beautyall/beauty_render1_00059.png`, '#d9b98c', [0.2, 0, 0.6, 1]),
  card('island', `${OLD}/Environments/island/beauty/beauty_RenderCam_00079.png`),
  card('scientist', `${OLD}/AllDemoreel/scientist/02_MarianaHerrera_FinalCharacter_RenderCam_body_FullQuality.jpg`, '#000', [0.35, 0.1, 0.65, 0.9]),
]));

const board = (group, src, more) => pic(`${group}/storyboard`, src, { w: 2200, q: 82, ...more });
if (want('halo')) await all([
  pic('halo/01-pendant', `${M}/Halo/Website/Stills/JPG/halo-01-pendant.jpg`, { w: 1080 }),
  board('halo', `${M}/Halo/Website/halo-storyboard.png`),
  pic('halo/viewport', `${HERE}poster-halo-viewport.png`, { w: 1080 }),
]);
if (want('instax')) await all([
  pic('instax/hey', `${HERE}instax-hey.png`, { w: 1080 }),
  board('instax', `${M}/Instax/Bocetos/instax-storyboard-2.png`),
  pic('instax/hero', `${M}/Instax/60fps/Render/INSTAX_film_60fps/INSTAX_film_60fps_0780.png`, { w: 1000, trim: true }),
  pic('instax/viewport', `${HERE}instax-viewport.png`, { w: 1080 }),
]);
if (want('jbl')) await all([
  pic('jbl/01-front', `${M}/JBL/Website/Stills/JPG/jbl-01-front.jpg`, { w: 1080 }),
  board('jbl', `${M}/JBL/Website/jbl-storyboard.png`),
  pic('jbl/viewport', `${HERE}jbl-viewport.png`, { w: 1080 }),
]);
if (want('coffee')) {
  const C = `${OLD}/Material/new-projects-media/owl-coffee`;
  await all([pic('coffee/02', `${C}/owl-coffee-02.jpg`, { w: 1080 }), board('coffee', `${C}/owl-coffee-storyboard.png`, { crop: [0, 0.076, 1, 0.924] }), pic('coffee/viewport', `${HERE}coffee-viewport.png`, { w: 1080 })]); // the board goes without the old name on top
}

// The stills of the dynamic island: frames of the final renders, in their own size, laid on the colors of each film.
// name: [frame, light, dark, crop]. The colors make a soft glow behind the transparent render.
const H = `${M}/Halo/60fps/Render`, J = `${M}/JBL/60fps/Render`, I = `${M}/Instax/60fps/Render`, O = `${M}/Owl_Coffee/60fps/Render`;
const STILLS = {
  halo: { emerald: [`${H}/film_9x16_60fps_esmeralda/collar/@0354`, '#0f6a58', '#04222a', [0, 0.2385, 1, 0.4167]], gold: [`${H}/gold/HALO_gold_0505.png`, '#3a2413', '#120a05'], chain: [`${H}/chain/HALO_chain_0683.png`, '#6b3a1c', '#1a0d08'], opening: [`${H}/film_9x16_60fps/collar/@0896`, '#6b3a1c', '#1a0d08', [0, 0, 1, 0.64]], flower: [`${H}/film_9x16_60fps/collar/@0990`, '#0a5a45', '#02241b', [0, 0.2, 1, 0.66]], petal: [`${H}/flower/HALO_flower_1099.png`, '#6b3a1c', '#1a0d08'], necklace: [`${H}/necklace/HALO_necklace_1460.png`, '#6b3a1c', '#1a0d08', [0.2265, 0, 0.547, 1]] },
  jbl: { hook: [`${J}/JBL_hook_16x9_60fps/JBL_hook_16x9_60fps_0142.png`, '#ff7a33', '#ff4e08'], front: [`${J}/JBL_7W_16x9_60fps/JBL_7W_16x9_60fps_0721.png`, '#fbf6ec', '#e6dccb', [0.15, -0.1, 0.7, 1.2]], play: [`${J}/JBL_film_60fps/JBL_film_60fps_0661.png`, '#ff7a33', '#ff4e08'], tilt: [`${J}/JBL_film_60fps/JBL_film_60fps_0477.png`, '#2f63ff', '#0d38d8', [0.175, 0.35, 0.9, 0.62]], back: [`${J}/JBL_film_60fps/JBL_film_60fps_0992.png`, '#ff7a33', '#ff4e08', [0.02, 0.2, 0.96, 0.7]] },
  coffee: { streak: [`${O}/OWL_film_60fps/OWL_film_60fps_0127.png`, 0, 0, [0, 0.2, 1, 0.68]], lid: [`${O}/OWL_lid_16x9_60fps/OWL_lid_16x9_60fps_0288.png`], row: [`${O}/OWL_row_16x9_60fps/OWL_row_16x9_60fps_0408.png`], tower: [`${O}/OWL_film_60fps/OWL_film_60fps_0408.png`], pair: [`${O}/OWL_film_60fps/OWL_film_60fps_0564.png`, 0, 0, [0, 0.14, 1, 0.7]] },
  instax: { lens: [`${I}/INSTAX_lens_16x9_60fps/INSTAX_lens_16x9_60fps_0101.png`, '#c9bff5', '#a99fe6'], hey: [`${I}/INSTAX_heyyou_16x9_60fps/INSTAX_heyyou_16x9_60fps_0327.png`, '#ffeaa6', '#fbd468'], closer: [`${I}/INSTAX_film_60fps/INSTAX_film_60fps_0477.png`, '#ffeaa6', '#fbd468', [0, 0.26, 1, 0.74]], button: [`${I}/INSTAX_film_60fps/INSTAX_film_60fps_0607.png`, '#d6f2e2', '#aeddc6'], photo: [`${I}/INSTAX_film_60fps/INSTAX_film_60fps_0955.png`, '#ffd9e2', '#f7b3c4', [0.06, 0.18, 0.88, 0.74]], oops: [`${I}/INSTAX_film_60fps/INSTAX_film_60fps_1215.png`, '#beb3f3', '#9b8fe2', [0.04, 0.13, 0.92, 0.66]] },
};
if (want('stills')) {
  const sizes = JSON.parse(fs.readFileSync(new URL('../lib/stills.json', import.meta.url))); // the pages of scripts/make-pages.mjs share this file
  for (const [group, list] of Object.entries(STILLS)) await all(Object.entries(list).map(async ([n, [file, light, dark, crop]]) => {
    const src = file.includes('@') ? `${file.split('@')[0]}${fs.readdirSync(file.split('@')[0]).find((f) => f.endsWith(file.split('@')[1] + '.png'))}` : file;
    let im = sharp(src); const m = await im.metadata();
    const [x, y, w, h] = crop ? [Math.round(crop[0] * m.width), Math.round(crop[1] * m.height), Math.round(crop[2] * m.width), Math.round(crop[3] * m.height)] : [0, 0, m.width, m.height];
    // a crop bigger than the render leaves room around the product
    const top = Math.max(0, -y), bottom = Math.max(0, y + h - m.height), left = Math.max(0, -x), right = Math.max(0, x + w - m.width);
    let out = await im.extract({ left: x + left, top: y + top, width: w - left - right, height: h - top - bottom }).extend({ top, bottom, left, right, background: '#0000' }).png({ compressionLevel: 1 }).toBuffer();
    if (light) {
      const glow = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs><radialGradient id="g" cx=".5" cy=".46" r=".72"><stop offset="0" stop-color="${light}"/><stop offset="1" stop-color="${dark}"/></radialGradient></defs><rect width="100%" height="100%" fill="url(#g)"/></svg>`;
      out = await sharp(Buffer.from(glow)).composite([{ input: out }]).png({ compressionLevel: 1 }).toBuffer();
    }
    fs.mkdirSync(`${OUT}${group}`, { recursive: true });
    await sharp(out).flatten({ background: '#000' }).webp({ quality: 90, effort: 5, smartSubsample: true }).toFile(`${OUT}${group}/still-${n}.webp`);
    await sharp(out).flatten({ background: '#000' }).resize({ width: 160, height: 160, fit: 'cover' }).webp({ quality: 84 }).toFile(`${OUT}${group}/still-${n}-s.webp`);
    sizes[group][n] = [w, h];
  }));
  fs.writeFileSync(new URL('../lib/stills.json', import.meta.url), JSON.stringify(sizes, null, 1));
}
if (want('ginos')) {
  const list = { cover: ['mockups/helado gino.png', 2400], sign2: ['mockups/Logo_Mockup_1.png', 1600], wall: ["mockups/gino's wall.png", 1800], bag1: ['bags/pngs/bag1.png', 1400], bag2: ['bags/pngs/bag2.png', 1400], bags: ['bags/pngs/bagset1.png', 2200], bags2: ['bags/pngs/bagset2.png', 2200], van: ['mockups/Delivery_Van_Mockup_1.png', 1600], stand: ['mockups/Outdoor_A-Stand_Mockup_3.png', 1600], shirts: ['Merch/shirt3.png', 1800], caps: ['Merch/cap1.png', 1800], poster: ['entrega-gino/illustraciones/ginos-post.png', 1400] };
  for (const [n, [f, w]] of Object.entries(list)) await pic(`ginos/${n}`, `${GINOS}/${f}`, { w, crop: n === 'cover' ? [0, 0.19, 0.78, 0.62] : undefined }); // the cover leaves room for the name
  await all([1, 2, 3].map((n) => pic(`ginos/friend-${n}`, `${GINOS}/entrega-gino/illustraciones/illustration${n}.png`, { w: 700, q: 88 })));
}
if (want('masxmenos')) {
  await all(['+simbolo', 'Xsimbolo', '-simbolo'].map((f, i) => pic(`masxmenos/sign-${i + 1}`, `${MXM}/LOGO/${f}.png`, { w: 663, q: 90 })));
  await pic('masxmenos/logo', `${MXM}/LOGO/Logosolo.png`, { w: 1600, q: 90, trim: true });
  // the caps, shirts and hoodies come from the PDFs of the presentation, saved as pictures in source-images/masxmenos
  await all(['caps-cream', 'caps-black', 'caps-wine', 'caps-grey', 'caps-signs', 'shirt-cream', 'shirt-black', 'hoodie-black'].map((n) => pic(`masxmenos/${n}`, `${HERE}masxmenos/${n}.webp`, { w: 2400, q: 84 })));
  const list = { patches: ['merch/Logos_Bordados.jpeg', 2400], banner: ['LOna/FINAL/Artboard 1.png', 1500], totes: ['Jaguar/IMG_0085.JPG', 1800] };
  for (const [n, [f, w]] of Object.entries(list)) await pic(`masxmenos/${n}`, `${MXM}/${f}`, { w });
}

// The products taken apart: every layer is trimmed, and its place, its travel and its outline go to lib/breakdown.json.
if (want('breakdown')) {
  const B = `${OLD}/renders/breakdown`, data = {}, r4 = (n) => Math.round(n * 1e4) / 1e4;
  for (const n of ['halo', 'jbl', 'coffee', 'instax']) {
    const plan = JSON.parse(fs.readFileSync(`${B}/${n}/plan.json`)); data[n] = [];
    fs.mkdirSync(`${OUT}${n}/parts`, { recursive: true });
    for (const [part, go] of Object.entries(plan.parts)) {
      const file = part.toLowerCase().replaceAll(' ', '-'), { data: px, info: { width: W, height: Hh } } = await sharp(`${B}/${n}/${file}.png`).ensureAlpha().extractChannel(3).raw().toBuffer({ resolveWithObject: true });
      let x0 = W, x1 = 0, y0 = Hh, y1 = 0; const rows = Array(Hh);
      for (let y = 0; y < Hh; y++) { let l = -1, r = -1; for (let x = 0; x < W; x++) if (px[y * W + x] > 40) { if (l < 0) l = x; r = x; } if (l >= 0) { rows[y] = [l, r]; x0 = Math.min(x0, l); x1 = Math.max(x1, r); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } }
      x0 = Math.max(0, x0 - 3); y0 = Math.max(0, y0 - 3); x1 = Math.min(W, x1 + 4); y1 = Math.min(Hh, y1 + 4);
      await sharp(`${B}/${n}/${file}.png`).extract({ left: x0, top: y0, width: x1 - x0, height: y1 - y0 }).webp({ quality: 90, alphaQuality: 95, effort: 5 }).toFile(`${OUT}${n}/parts/${file}.webp`);
      // the outline, from top to bottom: where the part starts and ends on the left and on the right
      const N = 24, edge = Array.from({ length: N + 1 }, (_, i) => { const y = Math.round(y0 + ((y1 - y0 - 1) * i) / N); for (let d = 0; d < Hh; d++) for (const k of [y - d, y + d]) if (rows[k]) return rows[k].map((v) => r4(v / W)); });
      data[n].push({ name: part, file, box: [x0, y0, x1 - x0, y1 - y0].map((v) => r4(v / W)), go, edge });
    }
  }
  fs.writeFileSync(new URL('../lib/breakdown.json', import.meta.url), JSON.stringify(data));
}
