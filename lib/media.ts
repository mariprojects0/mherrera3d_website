// Where the videos live: this one line. Locally they come from public/media.
// To serve them from Cloudflare R2, upload the same files there and put the address of the bucket here,
// for example "https://videos.example.com". It can also come from NEXT_PUBLIC_MEDIA_URL when building.
export const MEDIA = process.env.NEXT_PUBLIC_MEDIA_URL || "/media";
