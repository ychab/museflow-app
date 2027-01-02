import { useState } from "react";

// An image that says nothing: no text to translate.
const DECORATIVE = "";

// The corners come with the size: they grow with it.
type Props = { url: string | null; className: string };

/**
 * An album cover: a plain square, then the image. Never covered, cropped, blurred nor animated (the music provider's
 * rules). It says nothing that the name beside it does not: assistive tools pass over it.
 */
export function Cover({ url, className }: Props) {
  // An image that does not come, or that the security policy refuses, leaves the square.
  const [broken, setBroken] = useState<string | null>(null);

  return (
    <span className={`block aspect-square shrink-0 bg-line ${className}`}>
      {url && url !== broken && (
        <img
          src={url}
          alt={DECORATIVE}
          onError={() => setBroken(url)}
          className="size-full rounded-[inherit] object-contain"
        />
      )}
    </span>
  );
}
