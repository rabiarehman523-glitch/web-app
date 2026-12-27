"use client";
import { useEffect, useRef, useState } from "react";
import { Image as ImageIcon } from "lucide-react";
import { photoChain } from "@/lib/photoUrls";

<<<<<<< HEAD
interface Props { imageUrl?: string | null; sub: string; name?: string; seed?: string; view?: number; label?: string; colour?: string; /** small (480 px) copy for cards, bag, search: about 25 KB instead of 150 KB */ thumb?: boolean; /** above-the-fold image: load straight away instead of lazily */ priority?: boolean }

/** Local product photos (served by /api/photo) have a small copy; photos from other sites are used as they are. */
function thumbOf(u?: string | null): string | null {
  if (!u) return null;
  if (/^\/api\/photo\/[^/?]+\.jpg$/i.test(u)) return `${u}?w=480`;
  const m = /^\/products\/([^/]+\.jpg)$/i.exec(u);
  return m ? `/products/t/${m[1]}` : null;
}
=======
interface Props { imageUrl?: string | null; sub: string; name?: string; seed?: string; view?: number; label?: string; colour?: string }
>>>>>>> accc24dde0b0520475d4f20ac1806e4d3ee735b7

/**
 * Always a real photograph: the product's own/downloaded photo first, then a keyword-matched real photo,
 * and only if every source fails a neutral placeholder (never an illustration).
 */
<<<<<<< HEAD
export function ProductImage({ imageUrl, sub, name = "", seed = "", view = 0, label, thumb = false, priority = false }: Props) {
  const small = thumb ? thumbOf(imageUrl) : null;
  const urls = [small, imageUrl, ...photoChain(sub, seed || name, view)].filter((u): u is string => !!u);
=======
export function ProductImage({ imageUrl, sub, name = "", seed = "", view = 0, label }: Props) {
  const urls = [imageUrl, ...photoChain(sub, seed || name, view)].filter((u): u is string => !!u);
>>>>>>> accc24dde0b0520475d4f20ac1806e4d3ee735b7
  const [idx, setIdx] = useState(0);
  const ref = useRef<HTMLImageElement>(null);
  const key = urls.join("|");
  useEffect(() => { setIdx(0); }, [key]);
  // A server-rendered <img> can fail before React attaches onError, so check once hydrated.
  useEffect(() => { const el = ref.current; if (el && el.complete && el.naturalWidth === 0) setIdx((i) => i + 1); }, [idx, key]);
  const src = urls[idx];
  // A source that neither loads nor errors (slow/blocked host) is skipped after 7 seconds.
  useEffect(() => { const t = setTimeout(() => { const el = ref.current; if (el && !(el.complete && el.naturalWidth > 0)) setIdx((i) => i + 1); }, 7000); return () => clearTimeout(t); }, [idx, key]);
  if (!src) return <div className="art photo-ph" role="img" aria-label={label ?? name}><ImageIcon size={28} aria-hidden="true" /></div>;
  // eslint-disable-next-line @next/next/no-img-element
<<<<<<< HEAD
  return <img ref={ref} key={src} src={src} alt={label ?? name} className="art" style={{ objectFit: "cover", width: "100%", height: "100%" }} loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : "auto"} decoding="async" referrerPolicy="no-referrer" onError={() => setIdx((i) => i + 1)} />;
=======
  return <img ref={ref} key={src} src={src} alt={label ?? name} className="art" style={{ objectFit: "cover", width: "100%", height: "100%" }} loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={() => setIdx((i) => i + 1)} />;
>>>>>>> accc24dde0b0520475d4f20ac1806e4d3ee735b7
}
export default ProductImage;
