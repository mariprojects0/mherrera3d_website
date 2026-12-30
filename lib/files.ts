// The files of the entrance and the stories. MARK changes when any of them changes (next.config.mjs), so browsers can keep them for a month.
const v = `?v=${process.env.MARK}`;
export const LOGO = `/logo/logo_3d.glb${v}`;
export const film = (id: string, set: string) => `/seq/${id}/${set}.film${v}`;
export const last = (id: string) => `/seq/${id}/end.webp${v}`;
