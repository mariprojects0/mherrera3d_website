// The projects that have their own page here.
// `scenes` are the 3D ones: one screen, a list of views, each with its own picture. `brands` are the branding ones: a page to scroll.
type Picture = { src: string; alt: string; w: number; h: number; full?: string };
export type View = { key: string; title: string; text: string } & (
  | { image: Picture }
  | { video: { file: string; poster: string; sound?: boolean; w: number; h: number } }
  /** pictures of the dynamic island: name of the still (scripts/make-thumbs.mjs) and one line about it */
  | { stills: [string, string][] }
  /** the product in layers: name of the part, one line about it, side of its name, and at what height of the part (0 top, 1 bottom) */
  | { parts: { alt: string; note: string; labels: [string, string, "left" | "right", number?][] } }
  /** the long text, in big letters, with the facts under it */
  | { story: { more: string[]; facts: [string, string][] } }
);
export type Scene = { slug: string; name: string; line: string; views: View[]; next: string };

const board = (slug: string, alt: string, h = 1416): Picture => ({ src: `/work/${slug}/storyboard.webp`, alt, w: 2200, h, full: `/work/${slug}/storyboard.webp` });
const film = (slug: string, poster: string) => ({ file: `${slug}-film.mp4`, poster: `/work/${poster}.webp`, sound: true, w: 1080, h: 1920 });
const TOOLS: [string, string] = ["Made with", "Blender, After Effects"];

export const scenes: Scene[] = [
  {
    slug: "halo", name: "Halo", line: "Wear the first light", next: "jbl",
    views: [
      { key: "film", title: "Film", text: "An emerald leaves the rock, meets the gold, and becomes a flower on a chain. 27 seconds, with sound.", video: film("halo", "halo/01-pendant") },
      { key: "concept", title: "3D concept & details", text: "Follow one stone from the dark to the light. It starts as raw rock, and every scene brings it one step closer to being worn.", stills: [["rock", "Raw rock, with the crystals still inside"], ["burst", "It breaks, and one cut emerald is left"], ["gold", "Liquid gold fills the mold"], ["chain", "The links, still warm"], ["flower", "Six petals, all open"], ["petal", "Emerald, prong and polished gold"]] },
      { key: "breakdown", title: "Concept breakdown", text: "Six petals, each with its own stone, its own setting and its own prongs, so they can open one by one.", parts: { alt: "The pendant taken apart: center, prongs, emeralds, bail, gold petals and backing", note: "Six petals. One light.", labels: [["Center", "Holds the six petals.", "right"], ["Prongs", "Two small claws grip each stone.", "left", 0.22], ["Emeralds", "Pear cut, one per petal.", "left"], ["Bail", "Where it meets the chain.", "right"], ["Gold petals", "Polished gold settings.", "left"], ["Backing", "Throws light back into the stone.", "right"]] } },
      { key: "description", title: "Description", text: "A 3D jewelry film concept, told in raw rock, emerald and gold.", story: { more: ["I modeled the stones, the gold petals and the chain in Blender, then finished the motion, color and pacing in After Effects. The rock breaks, the gold closes around one emerald, and the flower opens petal by petal.", "The goal was a slow, precious reveal: from something buried in the dark to something you want to wear."], facts: [["Type", "Concept"], TOOLS, ["Length", "27 seconds, vertical"]] } },
      { key: "viewport", title: "Viewport", text: "The whole film in Blender, before the final render.", video: { file: "halo-viewport.mp4", poster: "/work/halo/viewport.webp", w: 1080, h: 1920 } },
      { key: "storyboard", title: "Storyboard", text: "Eight frames in pencil, before opening Blender.", image: board("halo", "Storyboard of Halo, eight frames") },
    ],
  },
  {
    slug: "jbl", name: "JBL Clip 5", line: "Get hooked", next: "coffee",
    views: [
      { key: "film", title: "Film", text: "CLICK. It clips on, drops in water, shows its back and clicks again. 23 seconds, with sound.", video: film("jbl", "jbl/01-front") },
      { key: "concept", title: "3D concept & details", text: "Everything starts with the carabiner. One click opens the film and one click ends it.", stills: [["front", "The whole speaker, at rest"], ["hook", "The carabiner, right before the click"], ["play", "Knit fabric, thread by thread"], ["tilt", "Ready to drop in water"], ["back", "The rubber stripes on its back"]] },
      { key: "breakdown", title: "Concept breakdown", text: "Every piece was modeled on its own, so the carabiner really opens and the buttons can be pressed.", parts: { alt: "The speaker taken apart: buttons, logo, carabiner, knit fabric, frame and rubber back", note: "Clip on. Drop in. Play on.", labels: [["Buttons", "Minus, play and plus.", "right"], ["Logo", "Raised letters, orange edge.", "left"], ["Carabiner", "The gate opens and clicks.", "right", 0.4], ["Knit fabric", "Wraps the whole speaker.", "left"], ["Frame", "Holds the ports and side buttons.", "right", 0.66], ["Rubber back", "Stripes that grip any surface.", "left", 0.62]] } },
      { key: "description", title: "Description", text: "A 3D product film concept for the JBL Clip 5, told in orange, cream and blue.", story: { more: ["I modeled every piece of the speaker in Blender, from the knit fabric to the carabiner, then finished the motion, color and pacing in After Effects. Each color has one job: orange for the click, blue for the water, cream for the places it goes.", "The goal was to make a small speaker feel loud: one clear move for each thing it can do, and a click you can almost hear."], facts: [["Type", "Concept"], TOOLS, ["Length", "23 seconds, vertical"]] } },
      { key: "viewport", title: "Viewport", text: "The whole film in Blender, before the final render.", video: { file: "jbl-viewport.mp4", poster: "/work/jbl/viewport.webp", w: 1080, h: 1920 } },
      { key: "storyboard", title: "Storyboard", text: "Eight frames in pencil, before opening Blender.", image: board("jbl", "Storyboard of JBL Clip 5, eight frames") },
    ],
  },
  {
    slug: "coffee", name: "M's Coffee", line: "Wake up wise", next: "instax",
    views: [
      { key: "film", title: "Film", text: "One tin in the dark, one streak of light, and a logo that wakes up with it. 12 seconds, with sound.", video: film("coffee", "coffee/02") },
      { key: "concept", title: "3D concept & details", text: "Two tins that mirror each other, and one streak of light that crosses them until the owl appears.", stills: [["streak", "One streak of light finds the logo"], ["lid", "The owl, pressed into the lid"], ["row", "Light into dark, dark into light"], ["tower", "The tins turn as they fall"], ["pair", "The two of them, side by side"]] },
      { key: "breakdown", title: "Concept breakdown", text: "Two mirrored tins, each with its own lid and its own fade.", parts: { alt: "Two coffee tins with their lids lifted", note: "Two tins. One owl.", labels: [["Latte lid", "The owl, pressed into the metal.", "left"], ["Latte to espresso", "Light into dark.", "left"], ["Espresso lid", "The same owl, dark roast.", "right"], ["Espresso to latte", "Dark into light.", "right"]] } },
      { key: "description", title: "Description", text: "A 3D packaging concept for an imagined coffee brand, built around my own owl logo and told in caramel, espresso and warm light.", story: { more: ["I modeled the tins and embossed lids in Blender, then finished the motion, color and pacing in After Effects. Two mirrored colorways, light into dark and dark into light, carry the whole story.", "The goal was a slow, premium reveal: one tin in the dark, one streak of light, and a logo that wakes up with it."], facts: [["Type", "Concept, 2026"], TOOLS, ["My role", "Concept, logo design, 3D modeling, texturing, lighting, animation, compositing. Ideation with Claude."]] } },
      { key: "viewport", title: "Viewport", text: "The tins in Blender, before the final render.", video: { file: "coffee-viewport.mp4", poster: "/work/coffee/viewport.webp", w: 1080, h: 960 } },
      { key: "storyboard", title: "Storyboard", text: "Eight frames in pencil, before opening Blender.", image: board("coffee", "Storyboard of M's Coffee, eight frames", 1309) },
    ],
  },
  {
    slug: "instax", name: "Instax Mini 13", line: "Don't blink", next: "halo",
    views: [
      { key: "film", title: "Film", text: "A sleepy camera wakes up, looks around, and takes its own picture. Guess who blinked. 21 seconds, with sound.", video: film("instax", "instax/hey") },
      { key: "concept", title: "3D concept & details", text: "What if the camera was the character? The lens is its eye, the shutter is its blink, and the photo is the punch line.", stills: [["lens", "The eye, opening its eyelids"], ["hey", "Hey, you"], ["closer", "It asks you to come closer"], ["button", "The shutter button lights up"], ["photo", "Wait for it"], ["oops", "Guess who blinked"]] },
      { key: "breakdown", title: "Concept breakdown", text: "The lens slides out in real steps, so it could be animated like an eye that wakes up.", parts: { alt: "The camera taken apart, from the lens to the back shell", note: "One eye. One blink.", labels: [["Optics", "The eye, with its eyelids.", "right"], ["Lens barrel", "Slides out to wake up.", "left", 0.7], ["Flash", "Tube, reflector and window.", "right"], ["Close-up ring", "Soft ribs to hold on to.", "left", 0.5], ["Front shell", "Soft lilac plastic.", "right", 0.45], ["Frame", "Holds both halves.", "left", 0.62], ["Photo", "Comes out at the top.", "right", 0.4], ["Back shell", "Room for the film.", "left", 0.6]] } },
      { key: "description", title: "Description", text: "A 3D product film concept for the Instax Mini 13, where the camera is the character, told in lilac, yellow and mint.", story: { more: ["I modeled the camera in Blender, inside and out, then finished the motion, color and pacing in After Effects. It wakes up, says hey, asks you to come closer, and then it is the one that blinks.", "The goal was charm before specs: a small story with a joke at the end, and a camera you want to say hello to."], facts: [["Type", "Concept"], TOOLS, ["Length", "21 seconds, vertical"]] } },
      { key: "viewport", title: "Viewport", text: "The whole film in Blender, before the final render.", video: { file: "instax-viewport.mp4", poster: "/work/instax/viewport.webp", w: 720, h: 1280 } },
      { key: "storyboard", title: "Storyboard", text: "Eight frames in pencil, before opening Blender.", image: board("instax", "Storyboard of Don't Blink, eight frames") },
    ],
  },
];

export type Tile = { src: string; alt: string; shape: string; bg?: string; fit?: "contain" };
export type Brand = {
  slug: string; name: string; line: string; lead: string; text: string[]; facts: [string, string][];
  /** `signs` are pieces of the brand that float on the color, in place of a photo */
  cover: { bg?: string; ink?: string } & ({ src: string; alt: string } | { signs: string[]; alt: string });
  /** each row holds one, two or three pictures; `shape` is width / height, and also how much of the row it takes */
  rows: { tiles: Tile[]; note?: string }[];
  next: string;
};

export const brands: Brand[] = [
  {
    slug: "ginos", name: "Gino's", line: "Ice cream branding", next: "masxmenos",
    lead: "A look that feels both nostalgic and fresh.",
    text: ["For this freelance project, I partnered with Gino's Ice Cream to refresh their visual identity.", "The goal was to create a cohesive brand system that extends from the storefront logo to the customer's hand."],
    facts: [["Type", "Freelance"], ["Work", "Brand identity, packaging, merch"], ["Made with", "Illustrator, Photoshop, Canva, AI"]],
    cover: { src: "ginos/cover", alt: "A hand holding a red Gino's cup on a pink wall" },
    rows: [
      { tiles: [{ src: "ginos/bags", alt: "Four paper bags in red and cream", shape: "1.78" }] },
      { tiles: [{ src: "ginos/friend-1", alt: "Popsicle character with a cap", shape: "1", bg: "#fdf6e0", fit: "contain" }, { src: "ginos/friend-2", alt: "Popsicle character smiling", shape: "1", bg: "#6fe3ff", fit: "contain" }, { src: "ginos/friend-3", alt: "Popsicle character with sunglasses", shape: "1", bg: "#ff6a5c", fit: "contain" }] },
      { tiles: [{ src: "ginos/sign2", alt: "Gino's sign on a wood wall", shape: "1.33" }, { src: "ginos/poster", alt: "Poster for the Colombian Gastronomy Festival", shape: "0.72" }] },
      { tiles: [{ src: "ginos/bag2", alt: "Red bag with the character pattern", shape: "1" }, { src: "ginos/bag1", alt: "Cream bag with the character pattern", shape: "1" }] },
      { tiles: [{ src: "ginos/van", alt: "Delivery van", shape: "1.33" }, { src: "ginos/wall", alt: "Round sign on the street", shape: "1.4" }] },
      { tiles: [{ src: "ginos/shirts", alt: "Popsicle Squad shirts", shape: "1.78" }] },
      { tiles: [{ src: "ginos/caps", alt: "Gino's caps", shape: "1.78" }, { src: "ginos/stand", alt: "Festival poster on the sidewalk", shape: "1.33" }] },
      { tiles: [{ src: "ginos/bags2", alt: "Bag collection on navy blue", shape: "1.78" }] },
    ],
  },
  {
    slug: "masxmenos", name: "Más x Menos", line: "Merch and campaign design", next: "ginos",
    lead: "Plus, times, minus. Three signs that dress a whole supermarket.",
    text: ["I partnered with Más x Menos to develop a cohesive visual campaign for the FIFA World Cup 2026. The three signs of the brand run through all of it: caps, shirts, tote bags, embroidery and large posters.", "The goal was to bring a global event close to home, and to make the store feel part of it."],
    facts: [["Type", "World Cup 2026 campaign"], ["Work", "Merch design, advertising"], ["Made with", "Illustrator, Canva, AI"]],
    cover: { signs: ["masxmenos/sign-1", "masxmenos/sign-2", "masxmenos/sign-3"], alt: "The three signs of the brand: plus, times and minus", bg: "#46758a", ink: "#f4f3ea" },
    rows: [
      { tiles: [{ src: "masxmenos/logo", alt: "Mi Super Más x Menos logo", shape: "1.18", bg: "#fff", fit: "contain" }, { src: "masxmenos/totes", alt: "Nine tote bags with the logo and the three signs", shape: "0.77" }] },
      { tiles: [{ src: "masxmenos/caps-signs", alt: "Cream cap with the three signs in front", shape: "1.78" }] },
      { tiles: [{ src: "masxmenos/caps-black", alt: "Black cap with the logo", shape: "1.78" }, { src: "masxmenos/caps-wine", alt: "Wine red cap with the logo", shape: "1.78" }] },
      { tiles: [{ src: "masxmenos/patches", alt: "Embroidered patches and logo on grey fabric", shape: "1.78" }] },
      { tiles: [{ src: "masxmenos/shirt-cream", alt: "Cream shirt, front, side and back", shape: "1.78" }, { src: "masxmenos/shirt-black", alt: "Black shirt, front, side and back", shape: "1.78" }] },
      { tiles: [{ src: "masxmenos/caps-cream", alt: "Cream cap with the logo", shape: "1.78" }, { src: "masxmenos/caps-grey", alt: "Grey cap with the logo", shape: "1.78" }] },
      { note: "The World Cup edition. The jaguar was made with AI, only for this campaign.", tiles: [{ src: "masxmenos/hoodie-black", alt: "Black hoodie with the jaguar on the back", shape: "1.78" }, { src: "masxmenos/banner", alt: "Banner with the services of the store", shape: "0.49" }] },
    ],
  },
];
