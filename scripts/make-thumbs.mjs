// Makes the small (480 px) copy of every product photo in public/products into public/products/t/.
// Cards, the bag and search results use these copies (about 25 KB instead of 150 KB), which keeps the shop fast.
// Usage: npm run images:thumbs        (only photos that have no small copy yet, or whose photo is newer)
//        npm run images:thumbs -- --all   (rebuild every small copy)
import fs from 'node:fs';
import path from 'node:path';

let sharp;
try { sharp = (await import('sharp')).default; } catch { console.error('The "sharp" package is not installed (it normally comes with Next.js). Run: npm install sharp'); process.exit(1); }
const dir = path.join(process.cwd(), 'public', 'products');
const out = path.join(dir, 't');
fs.mkdirSync(out, { recursive: true });
const all = process.argv.includes('--all');
let made = 0;
for (const f of fs.readdirSync(dir)) {
  if (!/\.(jpe?g|png|webp)$/i.test(f)) continue;
  const src = path.join(dir, f);
  const dst = path.join(out, f.replace(/\.(png|webp|jpeg)$/i, '.jpg'));
  if (!all && fs.existsSync(dst) && fs.statSync(dst).mtimeMs >= fs.statSync(src).mtimeMs) continue;
  const size = f.startsWith('site-cat-') ? 640 : 480;
  await sharp(src).resize(size, size, { fit: 'inside', withoutEnlargement: true }).jpeg({ quality: 76, progressive: true, mozjpeg: true }).toFile(dst);
  made++;
}
console.log(made ? `Made ${made} small photo${made === 1 ? '' : 's'} in public/products/t/` : 'All small photos are up to date.');
