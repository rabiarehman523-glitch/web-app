import type { Metadata, Viewport } from 'next';
import { cookies } from 'next/headers';
import './globals.css';
import AppProvider from '@/components/AppProvider';
import { getSessionOnce } from '@/lib/auth';
import { getServerCart } from '@/lib/cart';
import { wishlistIds } from '@/lib/account';
<<<<<<< HEAD
import { getRate } from '@/lib/fx';
import { getRules } from '@/lib/rules';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: { default: 'Metro Shoes - Footwear, handbags & accessories for Pakistan and the UK', template: '%s | Metro Shoes' },
=======

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: { default: 'Maison Sole - Footwear, handbags & accessories for Pakistan and the UK', template: '%s | Maison Sole' },
>>>>>>> accc24dde0b0520475d4f20ac1806e4d3ee735b7
  description: 'Shop ladies’ shoes, handbags and accessories with live stock, PKR and GBP pricing, cash on delivery in Pakistan and 14-day returns.',
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#0D1014' };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [user, jar] = await Promise.all([getSessionOnce(), cookies()]);
  const isCustomer = !user || user.role === 'customer';
<<<<<<< HEAD
  // Cart, wishlist and the exchange rate are independent of each other, so they are loaded together
  // (one round trip to the database instead of several in a row). The rate lets the browser convert prices instantly.
  const fxPromise = Promise.all([getRate(), getRules()])
    .then(([r, rules]) => (r.usable && r.rate ? { rate: r.rate, margin: rules.fxMarginMultiplier } : null))
    .catch(() => null);
  const [cartAndWish, fx] = await Promise.all([
    user && isCustomer ? Promise.all([getServerCart(user.id), wishlistIds(user.id)]) : Promise.resolve([[], [] as number[]] as const),
    fxPromise,
  ]);
  const [cart, wishlist] = cartAndWish;
=======
  // Cart and wishlist are independent, so they are loaded together (one round trip to the database instead of two).
  const [cart, wishlist] = user && isCustomer ? await Promise.all([getServerCart(user.id), wishlistIds(user.id)]) : [[], [] as number[]];
>>>>>>> accc24dde0b0520475d4f20ac1806e4d3ee735b7
  const currency: 'PKR' | 'GBP' = user && isCustomer ? (user.region === 'UK' ? 'GBP' : 'PKR') : jar.get('ms_cur')?.value === 'GBP' ? 'GBP' : 'PKR';
  return (
    <html lang="en">
      <body className="has-bottom-nav">
        <a className="skip-link" href="#main">Skip to content</a>
        <AppProvider initial={{
          user: user ? { id: user.id, fullName: user.fullName, email: user.email, role: user.role, region: user.region, emailVerified: user.emailVerified } : null,
<<<<<<< HEAD
          currency, cartCount: cart.reduce((a, c) => a + c.qty, 0), wishlist, fx,
=======
          currency, cartCount: cart.reduce((a, c) => a + c.qty, 0), wishlist,
>>>>>>> accc24dde0b0520475d4f20ac1806e4d3ee735b7
        }}>{children}</AppProvider>
      </body>
    </html>
  );
}
