import { preload } from "react-dom";
import Site from "@/components/Site";
import { LOGO } from "@/lib/files";

export default function Home() {
  preload(LOGO, { as: "fetch", crossOrigin: "anonymous" }); // the logo is the first thing to see
  return <Site />;
}
