'use client';
import { fmt } from '@/lib/money';
import { useApp } from './AppProvider';

/** Price shown in the currency currently selected in the header. Converts from the PKR price in the browser,
 *  so it changes the moment the toggle is pressed (cards, product page, related products, search results). */
export function PkrPrice({ pricePkr, salePkr, size }: { pricePkr: number; salePkr?: number | null; size?: 'lg' }) {
  const { money, currency } = useApp();
  return (
    <span className={size === 'lg' ? undefined : 'p-price'} style={size === 'lg' ? { display: 'contents' } : undefined}>
      <span className="price-now">{fmt(money(salePkr ?? pricePkr), currency)}</span>
      {salePkr != null && <span className="price-was"><span className="sr-only">Was </span>{fmt(money(pricePkr), currency)}</span>}
    </span>
  );
}

/** Format a PKR amount in the currency being shown now. */
export function usePkrFmt() {
  const { money, currency } = useApp();
  return (pkr: number, qty = 1) => fmt(money(pkr) * qty, currency);
}
