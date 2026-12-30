// The files of the entrance and the stories. MARK changes when any of them changes (next.config.mjs), so browsers can keep them for a month.
const v = `?v=${process.env.MARK}`;
export const LOGO = `/logo/logo_3d.glb${v}`;
export const frame = (clip: string, set: string, i: number) => `/seq/${clip}/${set}/${String(i).padStart(3, "0")}.webp${v}`;
