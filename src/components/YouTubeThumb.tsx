import { useState } from 'react';

export function extractYouTubeId(url?: string): string | null {
  if (!url) return null;
  const patterns = [
    /(?:youtu\.be\/)([A-Za-z0-9_-]{11})/,
    /[?&]v=([A-Za-z0-9_-]{11})/,
    /\/embed\/([A-Za-z0-9_-]{11})/,
    /\/shorts\/([A-Za-z0-9_-]{11})/,
  ];
  for (const re of patterns) {
    const match = url.match(re);
    if (match?.[1]) return match[1];
  }
  return null;
}

interface YouTubeThumbProps {
  videoUrl?: string;
  alt: string;
  className?: string;
  eager?: boolean;
}

/**
 * Renders a crisp 16:9 YouTube thumbnail, automatically falling back from
 * maxresdefault to hqdefault if YouTube returns a 404 or 120×90 stub image.
 */
export function YouTubeThumb({ videoUrl, alt, className = '', eager = false }: YouTubeThumbProps) {
  const id = extractYouTubeId(videoUrl);
  const [tier, setTier] = useState<'maxres' | 'hq'>('maxres');

  if (!id) return null;

  const src =
    tier === 'maxres'
      ? `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`
      : `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;

  return (
    <img
      src={src}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : undefined}
      decoding="async"
      onError={() => {
        if (tier === 'maxres') setTier('hq');
      }}
      onLoad={(e) => {
        // YouTube serves a 120×90 placeholder instead of 404 when maxres is missing
        if (tier === 'maxres' && e.currentTarget.naturalWidth <= 120) {
          setTier('hq');
        }
      }}
      className={className}
    />
  );
}
