'use client';

import { ImgHTMLAttributes, forwardRef, useCallback, useState } from 'react';
import { assetImage } from '@/lib/asset';
import { cn } from '@/lib/utils';

interface ImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> {
  src: string;
  priority?: boolean;
  fill?: boolean;
  sizes?: string;
}

export const Image = forwardRef<HTMLImageElement, ImageProps>(
  ({ src, className, priority = false, fill = false, sizes, ...props }, ref) => {
    const isExternal = src.startsWith('http') || src.startsWith('//') || src.startsWith('data:') || src.startsWith('blob:');
    const imageSrc = isExternal ? src : assetImage(src);
    const [hasError, setHasError] = useState(false);

    const handleError = useCallback(() => {
      setHasError(true);
    }, []);

    if (hasError) {
      return (
        <div
          ref={ref}
          className={cn(
            'flex items-center justify-center bg-surface/40 border border-white/60 rounded-full',
            fill ? 'absolute inset-0 w-full h-full' : 'w-16 h-16 md:w-32 md:h-32',
            className,
          )}
        >
          <span className="text-text-muted text-[10px]">Image unavailable</span>
        </div>
      );
    }

    return (
      <img
        ref={ref}
        src={imageSrc}
        className={cn(
          'transition-opacity duration-300',
          fill ? 'absolute inset-0 w-full h-full object-cover' : '',
          className
        )}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        sizes={sizes}
        onError={handleError}
        {...props}
      />
    );
  }
);

Image.displayName = 'Image';
