// Where the heavy videos live. Locally they come from public/media.
// Online, set NEXT_PUBLIC_MEDIA_URL to the CDN folder and nothing else has to change.
export const MEDIA = process.env.NEXT_PUBLIC_MEDIA_URL || "/media";
