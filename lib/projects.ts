// The projects that have their own page here.
// `scenes` are the 3D ones: one screen, a list of views, each with its own picture. `brands` are the branding ones: a page to scroll.
import sizes from "./stills.json";
import { works } from "./works";

type Picture = { src: string; alt: string; w: number; h: number; full?: string };
type Story = { more: (string | [string, string])[]; facts: [string, string][] };
export type View = { key: string; title: string; text: string } & (
  | { image: Picture }
  | { video: { file: string; poster: string; sound?: boolean; w: number; h: number } }
  /** pictures of the dynamic island: name of the still (scripts/make-thumbs.mjs) and one line about it */
  | { stills: [string, string][] }
  /** the product in layers: name of the part, how it was made in a few words, side of its name, and at what height of the part (0 top, 1 bottom) */
  | { parts: { alt: string; note: string; labels: [string, string, "left" | "right", number?][] } }
  /** the long text, in big letters, with the facts under it. A paragraph can be a pair: the name it starts with, and the rest */
  | { story: Story }
);
/** `tint` and `cover` are for the projects without colors of their own in globals.css: the ground of the page, and the picture beside the description (two of them stand side by side). `hero`: a picture without background for that same place, instead of the product in layers */
export type Scene = { slug: string; name: string; line: string; views: View[]; seo?: string; tint?: string; cover?: string[]; hero?: string };

const board = (slug: string, alt: string, h = 1416): Picture => ({ src: `/work/${slug}/storyboard.webp`, alt, w: 2200, h, full: `/work/${slug}/storyboard.webp` });
const film = (slug: string, poster: string) => ({ file: `${slug}-film.mp4`, poster: `/work/${poster}.webp`, sound: true, w: 1080, h: 1920 });
const TOOLS: [string, string] = ["Made with", "Blender, After Effects"];

const own: Scene[] = [
  {
    slug: "halo", name: "Halo", line: "Wear the first light",
    views: [
      { key: "film", title: "Film", text: "One emerald, alone in the light. Then the gold arrives, and it becomes a flower on a chain.", video: film("halo", "halo/01-pendant") },
      { key: "concept", title: "3D concept & details", text: "Follow one stone from the dark to the light. It starts alone, and every scene brings it one step closer to being worn.", stills: [["emerald", "One cut emerald, alone in the light"], ["gold", "Liquid gold fills the mold"], ["chain", "The links, still warm"], ["opening", "The petals open, one by one"], ["flower", "Six petals, all open"], ["petal", "Emerald, prong and polished gold"], ["necklace", "The full necklace"]] },
      { key: "breakdown", title: "Concept breakdown", text: "Six petals, each with its own stone, its own setting and its own prongs, so they can open one by one.", parts: { alt: "The pendant taken apart: center, prongs, emeralds, bail, gold petals and backing", note: "Six petals. One light.", labels: [["Center", "One single mesh.", "right"], ["Prongs", "Modeled once, copied to each petal.", "left", 0.22], ["Emeralds", "One faceted drop, glass shader.", "left"], ["Bail", "A ring and a loop, modeled apart.", "right"], ["Gold petals", "Modeled one, copied the other five.", "left"], ["Backing", "A metal shader that lights up.", "right"]] } },
      { key: "description", title: "Description", text: "A 3D jewelry film concept, told in emerald, light and gold.", story: { more: ["I modeled the stones, the gold petals and the chain in Blender, then finished the motion, color and pacing in After Effects. One emerald turns in the light, the gold fills its mold, the links join, and the flower opens petal by petal.", "The goal was a slow, precious reveal: from one stone alone in the dark to something you want to wear."], facts: [["Type", "Concept"], TOOLS] } },
      { key: "viewport", title: "Viewport", text: "The whole film in Blender, before the final render.", video: { file: "halo-viewport.mp4", poster: "/work/halo/viewport.webp", w: 1080, h: 1920 } },
      { key: "storyboard", title: "Storyboard", text: "Eight frames in pencil, before opening Blender.", image: board("halo", "Storyboard of Halo, eight frames") },
    ],
  },
  {
    slug: "jbl", name: "JBL Clip 5", line: "Get hooked",
    views: [
      { key: "film", title: "Film", text: "CLICK. It clips on, drops in water, shows its back and clicks again.", video: film("jbl", "jbl/01-front") },
      { key: "concept", title: "3D concept & details", text: "Everything starts with the carabiner. One click opens the film and one click ends it.", stills: [["front", "The whole speaker, at rest"], ["hook", "The carabiner, right before the click"], ["play", "Knit fabric, thread by thread"], ["tilt", "Ready to drop in water"], ["back", "The rubber stripes on its back"]] },
      { key: "breakdown", title: "Concept breakdown", text: "Every piece was modeled on its own, so the carabiner really opens and the buttons can be pressed.", parts: { alt: "The speaker taken apart: buttons, logo, carabiner, knit fabric, frame and rubber back", note: "Clip on. Drop in. Play on.", labels: [["Buttons", "Three pieces, rubber shader.", "right"], ["Logo", "Modeled letters, not a texture.", "left"], ["Carabiner", "The gate swings on its own control.", "right", 0.4], ["Knit fabric", "Subdivision plus a displacement map.", "left"], ["Frame", "One body, ports added apart.", "right", 0.66], ["Rubber back", "Modeled ribs, procedural rubber.", "left", 0.62]] } },
      { key: "description", title: "Description", text: "A 3D product film concept for the JBL Clip 5, told in orange, cream and blue.", story: { more: ["I modeled every piece of the speaker in Blender, from the knit fabric to the carabiner, then finished the motion, color and pacing in After Effects. Each color has one job: orange for the click, blue for the water, cream for the places it goes.", "The goal was to make a small speaker feel loud: one clear move for each thing it can do, and a click you can almost hear."], facts: [["Type", "Concept"], TOOLS] } },
      { key: "viewport", title: "Viewport", text: "The whole film in Blender, before the final render.", video: { file: "jbl-viewport.mp4", poster: "/work/jbl/viewport.webp", w: 1080, h: 1920 } },
      { key: "storyboard", title: "Storyboard", text: "Eight frames in pencil, before opening Blender.", image: board("jbl", "Storyboard of JBL Clip 5, eight frames") },
    ],
  },
  {
    slug: "coffee", name: "M's Coffee", line: "Wake up wise",
    views: [
      { key: "film", title: "Film", text: "One tin in the dark, one streak of light, and a logo that wakes up with it.", video: film("coffee", "coffee/02") },
      { key: "concept", title: "3D concept & details", text: "Two tins that mirror each other, and one streak of light that crosses them until the owl appears.", stills: [["streak", "One streak of light finds the logo"], ["lid", "The owl, pressed into the lid"], ["row", "Light into dark, dark into light"], ["tower", "The tins turn as they fall"], ["pair", "The two of them, side by side"]] },
      { key: "breakdown", title: "Concept breakdown", text: "Two mirrored tins, each with its own lid and its own fade.", parts: { alt: "Two coffee tins with their lids lifted", note: "Two tins. One owl.", labels: [["Latte lid", "My logo as a bump map, pressed in.", "left"], ["Latte to espresso", "A color ramp along the height.", "left"], ["Espresso lid", "Same lid, darker material.", "right"], ["Espresso to latte", "Same tin, ramp reversed.", "right"]] } },
      { key: "description", title: "Description", text: "A 3D packaging concept for an imagined coffee brand, built around my own owl logo and told in caramel, espresso and warm light.", story: { more: ["I modeled the tins and embossed lids in Blender, then finished the motion, color and pacing in After Effects. Two mirrored colorways, light into dark and dark into light, carry the whole story.", "The goal was a slow, premium reveal: one tin in the dark, one streak of light, and a logo that wakes up with it."], facts: [["Type", "Concept, 2026"], TOOLS, ["My role", "Concept, logo design, 3D modeling, texturing, lighting, animation, compositing. Ideation with Claude."]] } },
      { key: "viewport", title: "Viewport", text: "The tins in Blender, before the final render.", video: { file: "coffee-viewport.mp4", poster: "/work/coffee/viewport.webp", w: 1080, h: 960 } },
      { key: "storyboard", title: "Storyboard", text: "Eight frames in pencil, before opening Blender.", image: board("coffee", "Storyboard of M's Coffee, eight frames", 1309) },
    ],
  },
  {
    slug: "instax", name: "Instax Mini 13", line: "Don't blink", hero: "/work/instax/hero.webp",
    views: [
      { key: "film", title: "Film", text: "A sleepy camera wakes up, looks around, and takes its own picture. Guess who blinked.", video: film("instax", "instax/hey") },
      { key: "concept", title: "3D concept & details", text: "What if the camera was the character? The lens is its eye, the shutter is its blink, and the photo is the punch line.", stills: [["lens", "The eye, opening its eyelids"], ["hey", "Hey, you"], ["closer", "It asks you to come closer"], ["button", "The shutter button lights up"], ["photo", "Wait for it"], ["oops", "Guess who blinked"]] },
      { key: "breakdown", title: "Concept breakdown", text: "The lens slides out in real steps, so it could be animated like an eye that wakes up.", parts: { alt: "The camera taken apart, from the lens to the back shell", note: "One eye. One blink.", labels: [["Optics", "Two thin blades work as eyelids.", "right"], ["Lens barrel", "Two tubes, one inside the other.", "left", 0.7], ["Flash", "26 pieces, tube to window.", "right"], ["Close-up ring", "Six ribs placed around a ring.", "left", 0.5], ["Front shell", "Logos in relief.", "right", 0.45], ["Frame", "One mesh, plus strap eyelets.", "left", 0.62], ["Photo", "A sheet and its picture.", "right", 0.4], ["Back shell", "The seam and the screws are curves.", "left", 0.6]] } },
      { key: "description", title: "Description", text: "A 3D product film concept for the Instax Mini 13, where the camera is the character, told in lilac, yellow and mint.", story: { more: ["I modeled the camera in Blender, inside and out, then finished the motion, color and pacing in After Effects. It wakes up, says hey, asks you to come closer, and then it is the one that blinks.", "The goal was charm before specs: a small story with a joke at the end, and a camera you want to say hello to."], facts: [["Type", "Concept"], TOOLS] } },
      { key: "viewport", title: "Viewport", text: "The whole film in Blender, before the final render.", video: { file: "instax-viewport.mp4", poster: "/work/instax/viewport.webp", w: 720, h: 1280 } },
      { key: "storyboard", title: "Storyboard", text: "Eight frames in pencil, before opening Blender.", image: board("instax", "Storyboard of Don't Blink, eight frames") },
    ],
  },
];

// ---------- the projects of the previous site. Their texts are the ones Mariana wrote there ----------
const work = (id: string) => works.find((w) => w.id === id)!;
/** a picture made by scripts/make-pages.mjs, that opens in full size */
const sheet = (slug: string, name: string, alt: string): Picture => { const [w, h] = (sizes as unknown as Record<string, Record<string, [number, number]>>)[slug][name], src = `/work/${slug}/${name}.webp`; return { src, alt, w, h, full: src }; };
const clip = (file: string, poster: string, sound = false, w = 1920, h = 1080) => ({ file: `${file}.mp4`, poster: `/work/${poster}.webp`, sound, w, h });
const say = (more: Story["more"], ...facts: Story["facts"]): View => ({ key: "description", title: "Description", text: "", story: { more, facts } });
const detail = (stills: [string, string][]): View => ({ key: "concept", title: "3D concept & details", text: "", stills });
const page = (slug: string, cover: string | string[], seo: string, views: View[]): Scene => ({ slug, name: work(slug).name, line: work(slug).line, tint: work(slug).tint, cover: [cover].flat().map((c) => `/work/${slug}/${c}.webp`), seo, views });
const ROLE: [string, string] = ["My role", "Concept, 3D modeling, texturing, lighting, animation, compositing"];

const before: Scene[] = [
  page("northface", "still-logo", "A logo animation reimagining The North Face logo as soft pink puffer segments, using texture and physics in Blender and After Effects.", [
    { key: "film", title: "Film", text: "", video: clip("northface-film", "northface/still-logo", true, 1080, 1080) },
    detail([["full", "The complete logo"], ["logo", "The puffer segments, together"], ["pieces", "The segments, still floating"], ["detail", "Soft, airy, and structured"]]),
    say(["Re-thinking the iconic logo through texture and physics. I wanted to capture the feeling of putting on a down jacket, soft, airy, and structured. By swapping the standard hard lines for floating, soft-pink puffer segments, the logo builds itself with a sense of cozy weightlessness."], ["Type", "Exploration"], ["Made with", "Blender, After Effects"]),
    { key: "viewport", title: "Viewport", text: "", video: clip("northface-viewport", "northface/viewport", false, 1080, 1080) },
    { key: "storyboard", title: "Storyboard", text: "", image: sheet("northface", "storyboard", "Storyboard of The North Face, nine frames") },
    { key: "moodboard", title: "Moodboard", text: "", image: sheet("northface", "moodboard", "Moodboard: puffer jackets, inflated letters and a pink palette") },
  ]),
  page("chance", "still-pink", "A 3D commercial concept for Chanel Chance Eau Fraîche in glass, gold and pastel, modeled in Blender and finished in After Effects.", [
    { key: "film", title: "Film", text: "", video: clip("chance-film", "chance/still-three", true) },
    detail([["three", "The three bottles"], ["spray", "The cap lifts off"], ["cap", "The cap, from above"], ["purple", "Eau Splendide"], ["green", "Eau Fraîche"], ["pink", "Eau Tendre"]]),
    say(["A 3D commercial concept for Chanel Chance Eau Fraîche, a burst of freshness, told in glass, gold, and pastel.", "I built the bottle, cap, and floating gold elements in Blender, then finished the motion, colour, and pacing in After Effects. The goal was a luxury feel without a heavy look: crisp glass, soft light, and movement that feels light and effortless."], ["Type", "Concept, 2026"], ["Made with", "Blender, After Effects"], ROLE),
    { key: "viewport", title: "Viewport", text: "", video: clip("chance-viewport", "chance/viewport") },
    { key: "storyboard", title: "Storyboard", text: "", image: sheet("chance", "storyboard", "Storyboard of Take Your Chance, twelve frames") },
    { key: "moodboard", title: "Moodboard", text: "", image: sheet("chance", "moodboard", "Moodboard: perfume bottles in pink, purple and green") },
  ]),
  page("flaregun", "still-side", "A textured 3D flare gun prop created in collaboration with a film project, made in Blender, Maya and Substance Painter.", [
    { key: "film", title: "Turntable", text: "", video: clip("flaregun-film", "flaregun/still-side") },
    detail([["side", "The flare gun"], ["barrel", "The barrel"], ["grip", "The grip"], ["wire", "The wireframe"]]),
    say(["This prop was modeled in collaboration with a film and textured for a better showcase."], ["Made with", "Blender, Maya, Substance Painter, Marmoset Toolbag"]),
  ]),
  page("spionen", "cover-coat", "A hybrid 3D title sequence for Spionen, made in Blender and After Effects, with dramatic spotlighting, flowing pearls and richly detailed objects.", [
    { key: "film", title: "Title sequence", text: "", video: clip("spionen-film", "spionen/still-coat", true) },
    detail([["coat", "The coat"], ["mic", "The microphone"], ["mirror", "The dressing table"], ["pearls", "The pearls"], ["lipstick", "The lipstick"], ["perfume", "The perfume"], ["roses", "The roses"]]),
    say(["My latest hybrid title sequence. I wanted to visualize the plot of this amazing historical movie, the drama from the spotlight, the smooth movement of the pearls and also the detail in the objects made me very proud of this exploration."], ["Type", "Exploration"], ["Made with", "Blender, After Effects"]),
    { key: "storyboard", title: "Storyboard", text: "", image: sheet("spionen", "storyboard", "Storyboard of Spionen, twelve drawings on paper") },
    { key: "moodboard", title: "Moodboard", text: "", image: sheet("spionen", "moodboard", "Moodboard: spotlights, a mannequin, pearls and top secret papers") },
  ]),
  page("pirate", "still-barrels", "A richly modeled and textured 3D pirate scene built in Blender, Maya and Substance Painter and finished in After Effects.", [
    { key: "film", title: "Turntable", text: "", video: clip("pirate-film", "pirate/still-all") },
    detail([["all", "The whole scene"], ["barrels", "The barrels"], ["tap", "The tap"], ["sword", "The sword"]]),
    say(["This scene was modeled in great detail and textured to showcase a pirate's favorite."], ["Made with", "Blender, Maya, Substance Painter, After Effects, Marmoset Toolbag"]),
  ]),
  page("filomena", "still-table", "A 3D logo animation for the bakery Filomena Artesana, where a cake is boxed and a rolling pin completes the logo, made in Blender and After Effects.", [
    { key: "film", title: "Film", text: "", video: clip("filomena-film", "filomena/still-table", true, 1080, 1080) },
    detail([["table", "The finished cake"], ["cake", "The cake, from above"], ["open", "The box, still open"], ["fold", "The sides fold up"], ["pin", "The rolling pin glides into place"]]),
    say(["A 3D logo animation for Filomena Artesana, a bakery, created as a freelance commission.", "I wanted the logo to feel handmade, like everything on the table. A freshly finished cake is boxed in one continuous move: the sides fold up, the lid drops, and a rolling pin glides into place to become the top of the logo. Soft pinks, piped cream and playful timing give the brand a warm, sweet signature."], ["Type", "Freelance, 2026"], ["Made with", "Blender, After Effects"], ROLE),
    { key: "viewport", title: "Viewport", text: "", video: clip("filomena-viewport", "filomena/viewport", false, 1080, 1080) },
    { key: "storyboard", title: "Storyboard", text: "", image: sheet("filomena", "storyboard", "Storyboard of Filomena Artesana, eight frames") },
  ]),
  page("scientist", "still-face", "A 3D character study of a Croatian scientist obsessed with eternal life, created with Blender, Maya, Substance Painter and Marmoset Toolbag.", [
    { key: "film", title: "Turntable", text: "", video: clip("scientist-film", "scientist/still-profile") },
    detail([["face", "The face"], ["profile", "The skin"], ["front", "The full character"], ["back", "The coat, from the back"], ["syringe", "The syringe"]]),
    say(["This character is a Croatian scientist with a hunger for eternal life. He experimented on himself and killed others to achieve his goal."], ["Made with", "Blender, Maya, Substance Painter, Marmoset Toolbag"]),
    { key: "sketch", title: "Concept sketch", text: "", image: sheet("scientist", "sketch", "Line drawing of the character from five sides") },
  ]),
  page("gemstone", "still-full", "A detailed 3D weapon prop with a powerful glowing gem, made in Blender, Maya, Substance Painter and After Effects.", [
    { key: "film", title: "Turntable", text: "", video: clip("gemstone-film", "gemstone/still-gem") },
    detail([["full", "The whole weapon"], ["gem", "The gem"], ["handle", "The handle"], ["wire", "The wireframe"]]),
    say(["This prop was detailed and crafted to portray a stunning weapon with a very powerful glow."], ["Made with", "Blender, Maya, Substance Painter, After Effects, Marmoset Toolbag"]),
  ]),
  page("tiffany", "still-necklace", "A floral, shiny hybrid 2D and 3D ad concept for Tiffany & Co., made with a fellow designer in Blender, Cinema 4D and After Effects.", [
    { key: "film", title: "Film", text: "", video: clip("tiffany-film", "tiffany/still-title", true) },
    detail([["title", "Hidden Garden"], ["necklace", "The necklace"], ["stone", "The stone"], ["gems", "The gems"], ["door", "The door"], ["garden", "The garden behind it"]]),
    say(["Hybrid Ad concept for Tiffany and Co. Had a lot of fun mixing these two approaches, working with one of my peers to achieve this final result of a very floral and shiny look."], ["Type", "Collaboration"], ["Made with", "Blender, Adobe Illustrator, Photoshop, Cinema 4D, After Effects"]),
    { key: "moodboard", title: "Moodboard", text: "", image: sheet("tiffany", "moodboard", "Moodboard: flowers, gems and cut paper") },
  ]),
  page("coronel", "cover-title", "A personal title sequence for El Coronel No Tiene Quien Le Escriba, using procedural textures and physics to evoke isolation and time's slow erosion.", [
    { key: "film", title: "Title sequence", text: "", video: clip("coronel-film", "coronel/still-title", true) },
    { key: "logo", title: "Title animation", text: "", video: clip("coronel-title", "coronel/still-title") },
    detail([["title", "The title"], ["typewriter", "The typewriter"], ["pages", "The pages"], ["feathers", "The feathers"]]),
    say(["Translating literature into motion is a unique challenge. For this personal project, my role involved animating and simulating every shot from scratch. I focused heavily on procedural textures and physics simulations to evoke the book's central themes: isolation, the relentless weather, and the slow erosion of time."], ["Type", "Exploration"], ["Made with", "Blender, After Effects"]),
    { key: "logos", title: "Logo explorations", text: "", image: sheet("coronel", "logos", "Nine versions of the title and the credits") },
  ]),
  page("vintage", "still-player", "A detailed 3D vintage record player and nightstand crafted for the film Dahlia, modeled and textured in Blender, Maya and Substance Painter.", [
    { key: "film", title: "Turntable", text: "", video: clip("vintage-film", "vintage/still-all") },
    { key: "shot", title: "In the film", text: "", video: clip("vintage-shot", "vintage/shot") },
    detail([["all", "The record player and the nightstand"], ["player", "The record player"], ["stand", "The nightstand"]]),
    say(["This scene was detailed and crafted for this film, recreating a vintage record player and nightstand."], ["Film", "Dahlia"], ["Made with", "Blender, Maya, Substance Painter, Marmoset Toolbag"]),
  ]),
  page("logos", ["still-xbox", "still-lockheed"], "Hybrid 3D and 2D logo animation concepts for Xbox and Lockheed Martin, built in Blender and After Effects to show what makes each company unique.", [
    { key: "film", title: "Film", text: "", video: clip("logos-film", "logos/still-xbox", true) },
    detail([["xbox", "Xbox"], ["lockheed", "Lockheed Martin"]]),
    say(["Hybrid Logo Animations concept for Xbox and Lockheed Martin. Showcasing the uniqueness of both companies."], ["Type", "Exploration"], ["Made with", "Blender, After Effects"]),
    { key: "storyboard", title: "Storyboard: Xbox", text: "", image: sheet("logos", "storyboard-xbox", "Storyboard of the Xbox logo, six frames") },
    { key: "storyboard-2", title: "Storyboard: Lockheed Martin", text: "", image: sheet("logos", "storyboard-lockheed", "Storyboard of the Lockheed Martin logo, six frames") },
  ]),
  page("island", "still-wide", "A 3D environment portraying a castaway pirate slowly losing his mind, made with Blender, Maya, Substance Painter and After Effects.", [
    { key: "film", title: "Turntable", text: "", video: clip("island-film", "island/still-wide") },
    detail([["wide", "The whole island"], ["cabin", "The cabin"], ["grass", "The hull and the grass"]]),
    say(["This environment was created to represent the life of a castaway pirate, slowly losing his mind and very, very hopeless of being found."], ["Made with", "Blender, Maya, Substance Painter, After Effects, Marmoset Toolbag"]),
  ]),
  page("experiments", "still-scifi", "Animation and material experiments in Blender and After Effects by 3D motion designer Mariana Herrera Tovar.", [
    { key: "two-materials", title: "Two materials", text: "", video: clip("experiments-scifi", "experiments/clip-scifi", true, 1920, 1070) }, // the film is 1090 high, with a thin black edge that this leaves out
    { key: "glass", title: "Glass balls", text: "", video: clip("experiments-glass", "experiments/clip-glass", true) },
    { key: "cubes", title: "Cubes", text: "", video: clip("experiments-cubes", "experiments/clip-cubes", true) },
    detail([["scifi", "Two materials"], ["glass", "Glass"], ["cubes", "Cubes"]]),
    say([
      "Three small tests about how a material moves.",
      ["Two materials", "a glossy shell whose openings keep moving, with violet spheres underneath."],
      ["Glass balls", "clear glass that drifts, melts together when it touches, and splits the light into color."],
      ["Cubes", "a flight between a floor and a ceiling of metal cubes that rise and sink."],
    ], ["Type", "Exploration"], ["Made with", "Blender, After Effects"]),
    { key: "viewport", title: "Viewport", text: "", stills: [["grey-scifi", "Two materials"], ["grey-glass", "Glass balls"], ["grey-cubes", "Cubes"]] },
  ]),
];

/** All of them, in the order of the moving rows. Each page leads to the next one. */
export const scenes: Scene[] = works.flatMap((w) => [...own, ...before].find((s) => s.slug === w.id) ?? []);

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
    lead: "More for less, dressed for the World Cup.",
    text: ["I partnered with Más x Menos to develop a cohesive visual campaign for the FIFA World Cup 2026. The three signs of the brand run through all of it: caps, shirts, tote bags, embroidery and large posters.", "The goal was to bring a global event close to home, and to make the store feel part of it."],
    facts: [["Type", "World Cup 2026 campaign"], ["Work", "Merch design, advertising"], ["Made with", "Illustrator, Canva, AI"]],
    cover: { signs: ["masxmenos/sign-1", "masxmenos/sign-2", "masxmenos/sign-3"], alt: "The three signs of the Más x Menos brand", bg: "#46758a", ink: "#f4f3ea" },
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
