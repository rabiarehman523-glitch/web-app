import { route } from '@/lib/api';
import { getPriceCtx, listProducts } from '@/lib/catalogue';

/** Product cards for a list of ids: lets signed-out visitors see the favourites they saved in their browser. */
export const GET = route(async (req) => {
  const raw = new URL(req.url).searchParams.get('ids') ?? '';
  const ids = raw.split(',').map(Number).filter((n) => Number.isInteger(n) && n > 0).slice(0, 100);
  if (!ids.length) return { items: [] };
  return { items: await listProducts({ ids }, await getPriceCtx()) };
});
