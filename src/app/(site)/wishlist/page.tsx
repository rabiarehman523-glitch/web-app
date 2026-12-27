import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getSessionOnce } from '@/lib/auth';
import WishlistClient from '@/components/WishlistClient';
export const metadata: Metadata = { title: 'Favourites' };
export default async function WishlistPage() {
  const u = await getSessionOnce();
  if (u && u.role === 'customer') redirect('/account?tab=wishlist');
  return (
    <section className="section-sm"><div className="container">
      <h1 className="h1 mb-3">Your favourites</h1>
      <WishlistClient />
    </div></section>
  );
}
