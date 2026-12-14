import { useState } from 'react';
import { BookOpen, Compass, HeartHandshake } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  variant: 'hero' | 'story';
}

export function ResilientImage({ src, alt, variant }: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);

  const frameClass = 'relative overflow-hidden rounded-md';

  return (
    <div className="relative">
      <figure className={frameClass}>
        {!hasError ? (
          <img
            src={src}
            alt={alt}
            referrerPolicy="no-referrer"
            onError={() => setHasError(true)}
            className="w-full aspect-[4/3] object-cover rounded block"
          />
        ) : (
          <div
            role="img"
            aria-label={alt}
            className={`w-full aspect-[4/3] rounded flex flex-col items-center justify-center p-6 text-center gap-3 ${
              variant === 'hero'
                ? 'bg-gradient-to-br from-sage-tint via-warm-cream to-peach-tint'
                : 'bg-gradient-to-br from-peach-tint via-warm-cream to-sage-tint'
            }`}
          >
            <div className="w-12 h-12 rounded bg-forest-green text-white flex items-center justify-center">
              {variant === 'hero' ? (
                <BookOpen className="w-6 h-6" aria-hidden="true" />
              ) : (
                <HeartHandshake className="w-6 h-6" aria-hidden="true" />
              )}
            </div>
            <div className="flex items-center gap-1.5 text-forest-green font-headline text-lg">
              <Compass className="w-4 h-4" aria-hidden="true" />
              <span>CampusBridge</span>
            </div>
            <p className="text-sm text-light-on-surface-muted max-w-xs">{alt}</p>
          </div>
        )}
      </figure>
    </div>
  );
}
