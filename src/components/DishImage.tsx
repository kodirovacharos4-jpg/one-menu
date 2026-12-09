import { useState } from 'react';
import { UtensilsCrossed } from 'lucide-react';
import { isSafeClientImageUrl } from '../utils/format.ts';

interface DishImageProps {
  src: string;
  alt: string;
  className?: string;
  aspectClassName?: string;
}

export function DishImage({
  src,
  alt,
  className = '',
  aspectClassName = 'aspect-[4/3]',
}: DishImageProps) {
  const [failed, setFailed] = useState(false);
  const validSrc = isSafeClientImageUrl(src) && !failed;

  return (
    <div
      className={`relative overflow-hidden bg-[#222222] ${aspectClassName} ${className}`}
    >
      {validSrc ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#34302B] via-[#292929] to-[#1E1C1A] p-4 text-center">
          <UtensilsCrossed className="mb-2 h-7 w-7 text-[#E58A45]/80" strokeWidth={1.5} />
          <span className="line-clamp-2 max-w-[180px] text-xs font-medium text-[#FFF4E6]/75">
            {alt}
          </span>
        </div>
      )}
    </div>
  );
}
