import { useEffect, useState, type CSSProperties } from 'react';
import type { Crop, Img, Pic } from '../engine/types';

export const isCrop = (p: Pic): p is Crop => 'img' in p;
export const picSize = (p: Pic) => (isCrop(p) ? { w: p.w, h: p.h } : { w: p.w, h: p.h });
export const picSrc = (p: Pic) => (isCrop(p) ? p.img.src : p.src);

/** Background styles that show only the cropped part of an image, at any element size. */
export function cropStyle(c: Crop): CSSProperties {
  const { img } = c;
  const px = img.w === c.w ? 0 : (c.x / (img.w - c.w)) * 100;
  const py = img.h === c.h ? 0 : (c.y / (img.h - c.h)) * 100;
  return {
    backgroundImage: `url("${img.src}")`,
    backgroundSize: `${(img.w / c.w) * 100}% ${(img.h / c.h) * 100}%`,
    backgroundPosition: `${px}% ${py}%`,
    backgroundRepeat: 'no-repeat',
  };
}

/**
 * Shows a picture (whole image or crop). With `fit="cover"` the box keeps
 * its own size and the picture fills it; otherwise the box takes the
 * picture's aspect ratio.
 */
export function PicView({
  pic,
  className,
  style,
  alt = '',
  fit,
  focus,
}: {
  pic: Pic;
  className?: string;
  style?: CSSProperties;
  alt?: string;
  fit?: 'cover';
  focus?: string;
}) {
  if (isCrop(pic)) {
    return (
      <div
        role={alt ? 'img' : undefined}
        aria-label={alt || undefined}
        aria-hidden={alt ? undefined : true}
        className={className}
        style={{ ...(fit ? {} : { aspectRatio: `${pic.w} / ${pic.h}` }), ...cropStyle(pic), ...style }}
      />
    );
  }
  return (
    <img
      src={pic.src}
      alt={alt}
      draggable={false}
      className={className}
      style={{ ...(fit ? { objectFit: 'cover', objectPosition: focus ?? 'center 25%', width: '100%', height: '100%' } : { aspectRatio: `${pic.w} / ${pic.h}` }), ...style }}
    />
  );
}

// Canvas crops, for CSS that needs a standalone image (border-image 9-slice).
const cache = new Map<string, Promise<string>>();
const loaded = new Map<string, HTMLImageElement>();

function loadImg(src: string) {
  return new Promise<HTMLImageElement>((res, rej) => {
    const hit = loaded.get(src);
    if (hit) return res(hit);
    const im = new Image();
    im.decoding = 'async';
    im.onload = () => {
      loaded.set(src, im);
      res(im);
    };
    im.onerror = rej;
    im.src = src;
  });
}

export function cropURL(c: Crop): Promise<string> {
  const k = `${c.img.src}|${c.x},${c.y},${c.w},${c.h}`;
  let p = cache.get(k);
  if (!p) {
    p = loadImg(c.img.src).then((im) => {
      const cv = document.createElement('canvas');
      cv.width = c.w;
      cv.height = c.h;
      cv.getContext('2d')!.drawImage(im, c.x, c.y, c.w, c.h, 0, 0, c.w, c.h);
      return cv.toDataURL('image/webp', 0.9);
    });
    cache.set(k, p);
  }
  return p;
}

export function useCropURL(c: Crop | undefined): string | null {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!c) return;
    let live = true;
    cropURL(c).then((u) => live && setUrl(u)).catch(() => undefined);
    return () => {
      live = false;
    };
  }, [c]);
  return url;
}

export function preload(imgs: Img[]) {
  imgs.forEach((i) => void loadImg(i.src).catch(() => undefined));
}
