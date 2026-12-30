# mherrera3d website

Portfolio of Mariana Herrera Tovar. Next.js, React Three Fiber, drei, GSAP and Lenis, exported as plain files.

```
pnpm install
pnpm dev      # work on it
pnpm build    # makes the finished site in "out"
python3 scripts/serve.py   # shows "out" at http://localhost:4190
```

## Where things are

| To change | Open |
| --- | --- |
| The list of works in the two moving rows and in Motion, 3D Art and Branding | `lib/works.ts` |
| The texts and images of a project page | `lib/projects.ts` |
| The four projects of the home page: what each one does, second by second | `components/worlds.tsx` |
| When their stories start | `components/World.tsx` |
| The order of the home page | `ORDER`, in `components/Site.tsx` |
| How much scroll each project takes | `lib/deck.ts` |
| How each of them shares the screen with its text on phones | `share`, in `components/worlds.tsx` |
| The 3D logo of the entrance and how it flaps | `components/Owl.tsx` |
| The black wings that bring in the next project: how thin they are | `lib/wipe.ts` |
| How fast they fly | `UP` and `DOWN`, in `lib/flight.ts` |
| The 3D project pages (buttons on the left, image on the right) | `components/Viewer.tsx` |
| The dynamic island with the renders | `components/Island.tsx` |
| The product taken apart | `components/Breakdown.tsx` |
| The branding pages | `components/BrandPage.tsx` |
| The pages of the menu | `app/work/page.tsx`, `components/Shelf.tsx` (Motion, 3D Art, Branding), `components/About.tsx` |
| The menu itself, and the one that fills the screen on phones | `components/Nav.tsx` |
| The black wings between pages | `components/Passage.tsx` |
| Entrance and header of the home page | `components/Site.tsx` |
| Colors, type and layout | `app/globals.css` |
| The picture that shows when someone sends a link | `scripts/make-share.mjs` (which picture), `lib/share.ts` |
| The line under each page in Google | `description`, in the file of the page; `seo` in `lib/projects.ts` for the projects |
| The page for an address that does not exist | `app/not-found.tsx` |
| Where the videos are served from | `lib/media.ts` |
| Visit counter (Cloudflare Web Analytics) | `app/layout.tsx` |

## How the renders move

`pnpm films` turns transparent PNG renders into small films in `public/seq`, 60 pictures per second, one for computers and one for phones. Blender's own encoder makes them (`blender/film.py`). A film can't keep a transparent background, so each one has two halves: the picture, and its transparency in grey. `lib/films.ts` downloads them and takes their pictures out one by one, and `lib/player.ts` puts the halves together and paints them. Only the project on the screen and the next one are downloaded. The few browsers that can't open the films show the last picture (`end.webp`).

Halo is one take made of two renders: the petals of the film, and `blender/halo.py`, which goes on from its last picture with the camera stepping back to the whole necklace. The numbers at the top of `HaloWorld`, in `components/worlds.tsx`, say how big the flower is in them.

The home page is a deck: the screens lie one over the other and stay still, and the scroll only says which one is on top (`lib/deck.ts`). When it passes a mark, the wings bring the next project by themselves (`lib/flight.ts`), and its story plays every time someone comes down to it. The shape of the wings is drawn once and then only moved, which is light for a phone.

`pnpm thumbs` makes the cards of the rows, the stills of the island (at the size of the render) and the images of the project pages. `pnpm pages` makes the pictures of the fourteen projects that came from the previous site, from the 60 fps renders and from `source-images/pages`. The three scripts only read the originals. `pnpm share` makes the pictures of the links and the icons from the pictures already in `public`; `public/share/home.jpg` is a photo of the 3D logo of the entrance.

The 3D logo, `public/logo/logo_3d.glb`, is compressed. After exporting a new one: `npx @gltf-transform/cli@4.5.1 meshopt new.glb public/logo/logo_3d.glb --level medium`.

Browsers keep the logo and the films for a month (`public/_headers`). Their addresses end in a mark that changes when any of them changes (`next.config.mjs`, `lib/files.ts`), so a new version shows at once.

`blender/breakdown.py` renders every part of a product on its own, in its place, and writes how far it travels. `pnpm thumbs breakdown` trims those layers and writes their outline to `lib/breakdown.json`, and the page moves them. `blender/plans.py` says how each product comes apart, and `blender/coffee.py` renders the tins without background. None of them saves the original .blend.

## Videos

They play from `public/media` and are left out of git because of their size. The large pictures that `pnpm thumbs` starts from (`source-images`) stay out too. Online they live in the private Cloudflare R2 bucket `mherrera3d-videos`, with the same names, and the site finds them at the same address, `/media`.

## Online

The site runs on Cloudflare: `wrangler.jsonc` says how, and `worker/index.ts` sends the videos from the bucket and answers for the files that do not exist. If a file of the code does not arrive, for example in the seconds when a new version goes up, `lib/retry.ts` asks for it again and reloads the page. Cloudflare builds it with `pnpm build` and publishes it with `npx wrangler deploy`. To try it here without publishing anything, run `pnpm build` and `npx wrangler dev`; the bucket of that test is empty, and `npx wrangler r2 object put mherrera3d-videos/halo-film.mp4 --file=public/media/halo-film.mp4 --local` puts a video in it.
