// Makes the picture that shows when someone sends a link of a project (WhatsApp, LinkedIn, iMessage), and the icons of the site.
// Run: pnpm share
// It only reads pictures that are already in "public". The picture of the other pages, public/share/home.jpg, is a photo of the logo of the entrance.
import fs from 'node:fs';
import sharp from 'sharp';

const PUBLIC = new URL('../public/', import.meta.url).pathname, W = 1200, H = 630;

// project: [picture, how]. how: a crop [x, y, w] as fractions; "wide" when the whole picture must fit and its flat background goes on to the sides;
// or the two colors of the glow behind it (the ones of make-thumbs.mjs), to go on with that glow
const PICTURES = {
  northface: ['northface'], halo: ['halo/still-necklace', { light: '#6b3a1c', dark: '#1a0d08' }], ginos: ['ginos'], chance: ['chance/still-three'], jbl: ['jbl', 'wide'],
  flaregun: ['flaregun/still-side'], spionen: ['spionen/still-mirror', [0.18, 0.27, 0.64]], coffee: ['coffee'], pirate: ['pirate/still-all'], filomena: ['filomena/still-table', [0, 0.14, 1]],
  scientist: ['scientist'], instax: ['instax', 'wide'], gemstone: ['gemstone', 'wide'], tiffany: ['tiffany/still-title'], masxmenos: ['masxmenos'], coronel: ['coronel'],
  vintage: ['vintage/still-player', [0, 0, 1]], logos: ['logos/still-xbox'], island: ['island/still-wide'], experiments: ['experiments'],
};

fs.mkdirSync(PUBLIC + 'share', { recursive: true });
await Promise.all(Object.entries(PICTURES).map(async ([name, [src, how]]) => {
  let im = sharp(`${PUBLIC}work/${src}.webp`);
  const { width, height } = await im.metadata();
  if (how === 'wide') {
    const w = Math.round((H * width) / height), left = Math.floor((W - w) / 2);
    im = sharp(await im.resize(w, H).toBuffer()).extend({ left, right: W - w - left, extendWith: 'copy' });
  } else if (how?.light) {
    const w = Math.round((H * width) / height), glow = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs><radialGradient id="g" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(${W / 2} ${0.46 * H}) scale(${0.72 * w} ${0.72 * H})"><stop offset="0" stop-color="${how.light}"/><stop offset="1" stop-color="${how.dark}"/></radialGradient></defs><rect width="100%" height="100%" fill="url(#g)"/></svg>`;
    im = sharp(Buffer.from(glow)).composite([{ input: await im.resize(w, H).toBuffer() }]);
  } else if (how) {
    const [x, y, w] = how, across = Math.round(w * width);
    im = im.extract({ left: Math.round(x * width), top: Math.round(y * height), width: across, height: Math.round((across * H) / W) }).resize(W, H);
  } else im = im.resize(W, H, { fit: 'cover' });
  await im.flatten({ background: '#000' }).jpeg({ quality: 84, mozjpeg: true }).toFile(`${PUBLIC}share/${name}.jpg`);
}));

// The icons: the logo in cream on the brown of the entrance. Phones round the corners by themselves.
const mark = fs.readFileSync(PUBLIC + 'logo/mark.svg', 'utf8').match(/<path.*\/>/s)[0];
const drawing = (room, corner) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="${corner}" fill="#1d1611"/><svg x="${room}" y="${room}" width="${100 - room * 2}" height="${100 - room * 2}" viewBox="160 80 322 260" fill="#e2d9cc">${mark}</svg></svg>`;
const icon = (size, ...look) => sharp(Buffer.from(drawing(...look)), { density: (72 * size) / 100 }).resize(size, size).png({ compressionLevel: 9 }).toBuffer();
fs.writeFileSync(PUBLIC + 'apple-touch-icon.png', await icon(180, 14, 0));
fs.writeFileSync(PUBLIC + 'icon.svg', drawing(9, 20));
// favicon.ico, for the browsers that don't read SVG, is a small box with the same icon in two sizes
const sizes = [32, 48], pngs = await Promise.all(sizes.map((s) => icon(s, 9, 20)));
const head = Buffer.alloc(6 + 16 * sizes.length);
head.writeUInt16LE(1, 2); head.writeUInt16LE(sizes.length, 4);
sizes.reduce((at, s, i) => {
  head.set([s, s, 0, 0, 1, 0, 32, 0], 6 + 16 * i); head.writeUInt32LE(pngs[i].length, 14 + 16 * i); head.writeUInt32LE(at, 18 + 16 * i);
  return at + pngs[i].length;
}, head.length);
fs.writeFileSync(PUBLIC + 'favicon.ico', Buffer.concat([head, ...pngs]));
