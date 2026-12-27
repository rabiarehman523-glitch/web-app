'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Heart } from 'lucide-react';
import { useApp } from './AppProvider';
import ProductGrid from './ProductGrid';
import type { ProductCardDTO } from '@/lib/catalogue';

/** Favourites page for visitors who are not signed in (the list lives in this browser). */
export default function WishlistClient() {
  const { wishlist, toggleWish } = useApp();
  const [items, setItems] = useState<ProductCardDTO[] | null>(null);
  const key = wishlist.join(',');
  useEffect(() => {
    if (!key) { setItems([]); return; }
    let stop = false;
    fetch(`/api/wishlist/products?ids=${key}`, { cache: 'no-store' })
      .then((r) => r.json()).then((d) => {
        if (stop) return;
        const found: ProductCardDTO[] = d.items ?? [];
        setItems(found);
        // a saved product that was removed from the shop must not keep counting in the header
        const alive = new Set(found.map((p) => p.id));
        for (const id of wishlist) if (!alive.has(id)) void toggleWish(id, true);
      }).catch(() => { if (!stop) setItems([]); });
    return () => { stop = true; };
  }, [key]);
  if (items === null) return <p className="muted">Loading your favourites…</p>;
  if (!items.length) return (
    <div className="empty" style={{ textAlign: 'center', padding: '3rem 0' }}>
      <Heart size={48} aria-hidden="true" />
      <h2 className="h3 mt-2">No favourites yet</h2>
      <p className="muted mb-2">Tap the heart on any product to save it. No account needed.</p>
      <Link href="/shop" className="btn btn-dark">Browse the shop</Link>
    </div>
  );
  return <ProductGrid products={items.filter((p) => wishlist.includes(p.id))} cols4 />;
}
