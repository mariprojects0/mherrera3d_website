import { preload } from "react-dom";
import Site from "@/components/Site";

export default function Home() {
  preload("/logo/logo_3d.glb", { as: "fetch", crossOrigin: "anonymous" }); // the logo is the first thing to see
  return <Site />;
}
