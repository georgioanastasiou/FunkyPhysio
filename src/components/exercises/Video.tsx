/**
 * Bunny's player. It letterboxes portrait videos, so nothing is cropped. The
 * page itself sends no referrer; this frame sends only the site's origin, which
 * Bunny needs to restrict playback to our domains.
 */
export default function Video({ url, title }: { url: string; title: string }) {
  return (
    <iframe
      src={url}
      title={title}
      className="h-full w-full border-0"
      allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
      allowFullScreen
      referrerPolicy="strict-origin-when-cross-origin"
    />
  );
}
