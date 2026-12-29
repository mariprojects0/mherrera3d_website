// Every project on the site, in the order of the two moving rows. Text comes from marianaherreratovar.com.
// `href` points to the current site until a project has its own page here.
export type Kind = "Motion" | "3D Art" | "Branding";
/** `tint` is the color of its page in the lists of Motion, 3D Art and Branding */
export type Work = { id: string; name: string; line: string; kind: Kind; href: string; tint: string };

const now = "https://www.marianaherreratovar.com/";

export const works: Work[] = [
  // first row
  { id: "northface", name: "The North Face", line: "Never stop exploring", kind: "Motion", href: now + "thenorthface", tint: "#3a2530" },
  { id: "halo", name: "Halo", line: "Wear the first light", kind: "Motion", href: "/work/halo/", tint: "#04291f" },
  { id: "ginos", name: "Gino's", line: "Ice cream branding", kind: "Branding", href: "/work/ginos/", tint: "#5c1016" },
  { id: "chance", name: "Chance Chanel", line: "Take your chance", kind: "Motion", href: now + "takeyourchance", tint: "#2c3a34" },
  { id: "jbl", name: "JBL Clip 5", line: "Get hooked", kind: "Motion", href: "/work/jbl/", tint: "#6b2206" },
  { id: "flaregun", name: "Flare Gun", line: "The hero of your castaway moment", kind: "3D Art", href: now + "flaregun", tint: "#4a3406" },
  { id: "spionen", name: "Spionen", line: "Title sequence", kind: "Motion", href: now + "spionen", tint: "#17120f" },
  { id: "coffee", name: "M's Coffee", line: "Wake up wise", kind: "Motion", href: "/work/coffee/", tint: "#2a170d" },
  { id: "pirate", name: "Pirate Scene", line: "Want some rum?", kind: "3D Art", href: now + "piratescene", tint: "#0f2c35" },
  { id: "filomena", name: "Filomena Artesana", line: "Boxed with love", kind: "Motion", href: now + "filomena", tint: "#4a2230" },
  { id: "scientist", name: "Mad Scientist", line: "Killing for life", kind: "3D Art", href: now + "madscientist", tint: "#1b1f1a" },
  // second row
  { id: "instax", name: "Instax Mini 13", line: "Don't blink", kind: "Motion", href: "/work/instax/", tint: "#2c2260" },
  { id: "gemstone", name: "Gemstone Breaker", line: "The power of the gem", kind: "3D Art", href: now + "gemstonebreaker", tint: "#2b2632" },
  { id: "tiffany", name: "Tiffany & Co.", line: "Hidden garden", kind: "Motion", href: now + "tiffanyco", tint: "#0c4744" },
  { id: "masxmenos", name: "Más x Menos", line: "Merch and campaign design", kind: "Branding", href: "/work/masxmenos/", tint: "#20424f" },
  { id: "coronel", name: "El Coronel", line: "Title sequence", kind: "Motion", href: now + "elcoronelnotienequienleescriba", tint: "#2b241a" },
  { id: "vintage", name: "Vintage Scene", line: "For music lovers", kind: "3D Art", href: now + "vintagescene", tint: "#3d2a16" },
  { id: "logos", name: "Logo Animations", line: "Xbox and Lockheed Martin", kind: "Motion", href: now + "logoanimations", tint: "#10261a" },
  { id: "island", name: "Deserted Island", line: "Loneliness and madness", kind: "3D Art", href: now + "desertedisland", tint: "#12313a" },
  { id: "experiments", name: "Experiments", line: "Animations and materials", kind: "Motion", href: now + "cubeworld", tint: "#26262b" },
  { id: "tourist", name: "The Tourist", line: "Canyon scene in Unreal Engine", kind: "3D Art", href: now + "thetourist", tint: "#4d2412" },
];

export const kinds: Kind[] = ["Motion", "3D Art", "Branding"];
export const outside = (w: Work) => w.href.startsWith("http");
export const slug = (k: Kind) => k.toLowerCase().replace(" ", "-");
