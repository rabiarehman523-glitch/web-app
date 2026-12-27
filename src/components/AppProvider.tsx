'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2, AlertTriangle, Info } from 'lucide-react';
<<<<<<< HEAD
import { pkrToGbp } from '@/lib/money';
=======
>>>>>>> accc24dde0b0520475d4f20ac1806e4d3ee735b7
import { api, ApiError, backupCart, clearGuestCart, flushDiagnostics, getGuestCart, reportClientError, setGuestCart, type GuestItem } from '@/lib/apiClient';

export interface AppUser { id: number; fullName: string; email: string; role: string; region: 'PK' | 'UK'; emailVerified: boolean }
type ToastKind = 'ok' | 'err' | 'info';
interface Toast { id: number; msg: ReactNode; kind: ToastKind }
interface Ctx {
  user: AppUser | null; currency: 'PKR' | 'GBP'; cartCount: number; wishlist: number[];
  toast: (msg: ReactNode, kind?: ToastKind) => void;
  addToCart: (variantId: number, qty: number, priceSeenPkr: number) => Promise<boolean>;
  setCartQty: (variantId: number, qty: number) => Promise<void>;
  setCount: (n: number) => void;
<<<<<<< HEAD
  toggleWish: (productId: number, silent?: boolean) => Promise<void>;
  setCurrency: (c: 'PKR' | 'GBP') => Promise<void>;
  /** Show a currency chosen elsewhere (e.g. the checkout address country) without touching the cookie. */
  syncCurrency: (c: 'PKR' | 'GBP') => void;
  /** Convert a PKR amount to the currency being shown right now (same formula as the server: per-unit, then half-up rounding). */
  money: (pkr: number) => number;
  /** Increases after the server has stored a new currency; carts and checkout re-price when it changes. */
  curTick: number;
  signOut: () => Promise<void>;
  afterLogin: () => void;
}
const GUEST_WISH = 'ms_guest_wishlist';
const AppCtx = createContext<Ctx | null>(null);
export const useApp = () => { const c = useContext(AppCtx); if (!c) throw new Error('useApp outside provider'); return c; };

export default function AppProvider({ initial, children }: { initial: { user: AppUser | null; currency: 'PKR' | 'GBP'; cartCount: number; wishlist: number[]; fx: { rate: number; margin: number } | null }; children: ReactNode }) {
=======
  toggleWish: (productId: number) => Promise<void>;
  setCurrency: (c: 'PKR' | 'GBP') => Promise<void>;
  signOut: () => Promise<void>;
  afterLogin: () => void;
}
const AppCtx = createContext<Ctx | null>(null);
export const useApp = () => { const c = useContext(AppCtx); if (!c) throw new Error('useApp outside provider'); return c; };

export default function AppProvider({ initial, children }: { initial: { user: AppUser | null; currency: 'PKR' | 'GBP'; cartCount: number; wishlist: number[] }; children: ReactNode }) {
>>>>>>> accc24dde0b0520475d4f20ac1806e4d3ee735b7
  const router = useRouter();
  const [user] = useState(initial.user);
  const [cartCount, setCount] = useState(initial.cartCount);
  const [wishlist, setWishlist] = useState(initial.wishlist);
<<<<<<< HEAD
  const [wantedCurrency, setCurrencyState] = useState<'PKR' | 'GBP'>(initial.currency);
  // without an exchange rate prices can only be shown in PKR (never a pound sign on a rupee amount)
  const currency: 'PKR' | 'GBP' = wantedCurrency === 'GBP' && !initial.fx ? 'PKR' : wantedCurrency;
  const [curTick, setCurTick] = useState(0);
  // The server re-sends its currency after a navigation (login, region change): follow it.
  useEffect(() => { setCurrencyState(initial.currency); }, [initial.currency]);
=======
>>>>>>> accc24dde0b0520475d4f20ac1806e4d3ee735b7
  const [toasts, setToasts] = useState<Toast[]>([]);
  const tid = useRef(0);
  const isCustomer = !user || user.role === 'customer';

  const toast = useCallback((msg: ReactNode, kind: ToastKind = 'info') => {
    const id = ++tid.current;
    setToasts((t) => [...t.slice(-2), { id, msg, kind }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), kind === 'err' ? 6500 : 4200);
  }, []);

  // guest cart count (browser session) - and global error diagnostics
  useEffect(() => {
    if (!user) setCount(getGuestCart().reduce((a, i) => a + i.qty, 0));
    const onErr = (e: ErrorEvent) => { void reportClientError(e.message, e.error?.stack); };
    const onRej = (e: PromiseRejectionEvent) => { void reportClientError(String(e.reason?.message ?? e.reason), e.reason?.stack); };
    const onOnline = () => { void flushDiagnostics(); };
    window.addEventListener('error', onErr); window.addEventListener('unhandledrejection', onRej); window.addEventListener('online', onOnline);
    void flushDiagnostics();
    return () => { window.removeEventListener('error', onErr); window.removeEventListener('unhandledrejection', onRej); window.removeEventListener('online', onOnline); };
  }, [user]);

<<<<<<< HEAD
  // Guests keep favourites in this browser (no sign-in needed); they are merged into the account at login.
  useEffect(() => {
    if (user) return;
    try { const raw = JSON.parse(localStorage.getItem(GUEST_WISH) || '[]'); if (Array.isArray(raw)) setWishlist(raw.filter((n) => Number.isInteger(n))); } catch { /* ignore */ }
  }, [user]);

=======
>>>>>>> accc24dde0b0520475d4f20ac1806e4d3ee735b7
  const addToCart = useCallback(async (variantId: number, qty: number, priceSeenPkr: number) => {
    try {
      if (user) {
        const r = await api<{ view: { count: number } }>('/api/cart', { body: { op: 'add', variantId, qty } });
        setCount(r.view.count);
      } else {
        const items = getGuestCart();
        const ex = items.find((i) => i.variantId === variantId);
        const want = (ex?.qty ?? 0) + qty;
        const next: GuestItem[] = ex ? items.map((i) => (i.variantId === variantId ? { ...i, qty: want, priceSeenPkr } : i)) : [...items, { variantId, qty, priceSeenPkr }];
        const r = await api<{ view: { lines: { variantId: number; qty: number }[]; count: number } }>('/api/cart/price', { body: { items: next } });
        const line = r.view.lines.find((l) => l.variantId === variantId);
        if (!line) throw new ApiError('Sorry, that size and colour is out of stock.', 409);
        if (line.qty < want) {
          setGuestCart(r.view.lines.map((l) => ({ variantId: l.variantId, qty: l.qty, priceSeenPkr: items.find((i) => i.variantId === l.variantId)?.priceSeenPkr ?? priceSeenPkr })));
          setCount(r.view.count);
          toast(`Only ${line.qty} available - your bag now has ${line.qty}.`, 'err');
          return false;
        }
        setGuestCart(next); setCount(next.reduce((a, i) => a + i.qty, 0));
      }
      toast(<span>Added to your bag. <a href="/cart">View bag</a></span>, 'ok');
      return true;
    } catch (e) {
      toast(e instanceof ApiError ? e.message : 'Could not add to bag', 'err');
      return false;
    }
  }, [user, toast]);

  const setCartQty = useCallback(async (variantId: number, qty: number) => {
    if (user) {
      const r = await api<{ view: { count: number } }>('/api/cart', { body: { op: qty <= 0 ? 'remove' : 'set', variantId, qty } });
      setCount(r.view.count);
    } else {
      const items = getGuestCart().map((i) => (i.variantId === variantId ? { ...i, qty } : i)).filter((i) => i.qty > 0);
      setGuestCart(items); setCount(items.reduce((a, i) => a + i.qty, 0));
    }
  }, [user]);

<<<<<<< HEAD
  const toggleWish = useCallback(async (productId: number, silent?: boolean) => {
    const on = !wishlist.includes(productId);
    if (!user) {
      const next = on ? [...wishlist, productId] : wishlist.filter((x) => x !== productId);
      setWishlist(next);
      try { localStorage.setItem(GUEST_WISH, JSON.stringify(next)); } catch { /* private mode: keep in memory only */ }
      if (!silent) toast(on ? 'Saved to your favourites' : 'Removed from your favourites', 'ok');
      return;
    }
=======
  const toggleWish = useCallback(async (productId: number) => {
    if (!user) { toast(<span>Please <a href={`/login?next=${encodeURIComponent(location.pathname + location.search)}`}>sign in</a> to save items to your wishlist.</span>, 'info'); return; }
    const on = !wishlist.includes(productId);
>>>>>>> accc24dde0b0520475d4f20ac1806e4d3ee735b7
    setWishlist((w) => (on ? [...w, productId] : w.filter((x) => x !== productId)));
    try { await api('/api/wishlist', { body: { productId, on } }); toast(on ? 'Saved to your wishlist' : 'Removed from your wishlist', 'ok'); }
    catch (e) { setWishlist((w) => (on ? w.filter((x) => x !== productId) : [...w, productId])); toast(e instanceof ApiError ? e.message : 'Could not update wishlist', 'err'); }
  }, [user, wishlist, toast]);

<<<<<<< HEAD
  const setCurrency = useCallback(async (c: 'PKR' | 'GBP') => {
    if (c === 'GBP' && !initial.fx) { toast('The GBP exchange rate is not available right now. Prices stay in PKR.', 'err'); return; }
    setCurrencyState(c); // prices on the page change immediately, no refresh needed
    try { await api('/api/currency', { body: { currency: c } }); setCurTick((t) => t + 1); router.refresh(); }
    catch { setCurrencyState(wantedCurrency); toast('Could not change currency', 'err'); }
  }, [initial.fx, wantedCurrency, router, toast]);
  const syncCurrency = useCallback((c: 'PKR' | 'GBP') => { setCurrencyState(c); }, []);
  const money = useCallback((pkr: number) => (currency === 'GBP' && initial.fx ? pkrToGbp(pkr, initial.fx.rate, initial.fx.margin) : Math.round(pkr * 100) / 100), [currency, initial.fx]);
  const signOut = useCallback(async () => { await api('/api/auth/logout', { body: {} }); clearGuestCart(); window.location.href = '/'; }, []);
  const afterLogin = useCallback(() => {
    clearGuestCart();
    // merge favourites saved while signed out into the account
    try {
      const ids: number[] = JSON.parse(localStorage.getItem(GUEST_WISH) || '[]');
      localStorage.removeItem(GUEST_WISH);
      for (const id of ids) if (Number.isInteger(id)) void api('/api/wishlist', { body: { productId: id, on: true } }).catch(() => {});
    } catch { /* ignore */ }
  }, []);
=======
  const setCurrency = useCallback(async (c: 'PKR' | 'GBP') => { await api('/api/currency', { body: { currency: c } }); router.refresh(); }, [router]);
  const signOut = useCallback(async () => { await api('/api/auth/logout', { body: {} }); clearGuestCart(); window.location.href = '/'; }, []);
  const afterLogin = useCallback(() => { clearGuestCart(); }, []);
>>>>>>> accc24dde0b0520475d4f20ac1806e4d3ee735b7

  // keep a local copy of the cart for crash recovery
  useEffect(() => { if (!user) backupCart(getGuestCart()); }, [user, cartCount]);

<<<<<<< HEAD
  const value = useMemo<Ctx>(() => ({ user, currency, cartCount, wishlist, toast, addToCart, setCartQty, setCount, toggleWish, setCurrency, syncCurrency, money, curTick, signOut, afterLogin }),
    [user, currency, cartCount, wishlist, toast, addToCart, setCartQty, toggleWish, setCurrency, syncCurrency, money, curTick, signOut, afterLogin]);
=======
  const value = useMemo<Ctx>(() => ({ user, currency: initial.currency, cartCount, wishlist, toast, addToCart, setCartQty, setCount, toggleWish, setCurrency, signOut, afterLogin }),
    [user, initial.currency, cartCount, wishlist, toast, addToCart, setCartQty, toggleWish, setCurrency, signOut, afterLogin]);
>>>>>>> accc24dde0b0520475d4f20ac1806e4d3ee735b7
  void isCustomer;

  return (
    <AppCtx.Provider value={value}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast ${t.kind === 'ok' ? 'ok' : t.kind === 'err' ? 'err' : ''}`}>
            {t.kind === 'ok' ? <CheckCircle2 size={18} /> : t.kind === 'err' ? <AlertTriangle size={18} /> : <Info size={18} />}
            <div>{t.msg}</div>
          </div>
        ))}
      </div>
    </AppCtx.Provider>
  );
}
