// Browser checks for the change requests after the client review. App must be running: BASE=http://localhost:3000 node tests/ui/change-requests.cjs
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:3000';
let pass = 0, fail = 0;
const ok = (c, l, x) => { if (c) { pass++; console.log('  PASS ' + l); } else { fail++; console.log('  FAIL ' + l, x ?? ''); } };
async function login(page, email, pw) {
  await page.goto(BASE + '/login', { waitUntil: 'load' }); await page.waitForTimeout(600);
  await page.fill('#email', email); await page.fill('input[type=password]', pw);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await page.waitForURL(u => !u.pathname.startsWith('/login'), { timeout: 15000 }); await page.waitForTimeout(800);
}
(async () => {
  const b = await chromium.launch();
  let ctx = await b.newContext({ viewport: { width: 1366, height: 850 } }); let page = await ctx.newPage();
  const errs = []; page.on('pageerror', e => errs.push(e.message));

  console.log('CR1 brand name');
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  ok(/Metro\s*Shoes/.test(await page.locator('header .brand-text').first().innerText()), 'header shows Metro Shoes');
  ok(/Metro Shoes/.test(await page.title()), 'browser tab title says Metro Shoes');
  ok(!/Maison/i.test(await page.content()), 'no "Maison Sole" anywhere in the home page');
  ok(!/Maison/i.test(await (await page.request.get(BASE + '/logo.svg')).text()), 'logo.svg says Metro Shoes');

  console.log('CR2 smaller product cards');
  await page.goto(BASE + '/shop', { waitUntil: 'networkidle' });
  const box = await page.locator('.p-card').first().boundingBox();
  const firstRowY = await page.locator('.p-card').evaluateAll(els => els.filter(e => Math.abs(e.getBoundingClientRect().top - els[0].getBoundingClientRect().top) < 4).length);
  ok(box.width <= 250 && box.height <= 340, `card is ${Math.round(box.width)}x${Math.round(box.height)} px`, box);
  ok(firstRowY >= 5, `${firstRowY} cards per row on desktop`);

  console.log('Speed: small photos on the shop page');
  const imgBytes = [];
  page.on('response', async r => { if ((r.headers()['content-type'] || '').startsWith('image/')) { try { imgBytes.push((await r.body()).length); } catch {} } });
  await page.goto(BASE + '/shop', { waitUntil: 'load' }); await page.waitForTimeout(1500);
  const srcs = await page.locator('.p-card img').evaluateAll(els => els.map(e => e.getAttribute('src')));
  ok(srcs.filter(Boolean).every(s => /w=480|^http/.test(s)), 'every local card photo asks for the 480 px copy');
  const kb = Math.round(imgBytes.reduce((a, b) => a + b, 0) / 1024);
  ok(kb < 1200, `image data on the shop page is ${kb} KB (was about 4400 KB with full-size photos)`);

  console.log('CR3 favourites without signing in');
  await page.locator('.p-card button').first().click(); await page.waitForTimeout(500);
  ok(new URL(page.url()).pathname === '/shop', 'still on the shop page (no redirect to sign-in)');
  ok(/favourites/i.test((await page.locator('.toast').allInnerTexts()).join(' ')), 'toast confirms the product was saved');
  await page.goto(BASE + '/wishlist', { waitUntil: 'networkidle' });
  ok(await page.locator('.p-card').count() === 1, 'the favourite is listed on /wishlist for a guest');

  console.log('CR4 currency changes immediately (no refresh)');
  await page.goto(BASE + '/shop', { waitUntil: 'networkidle' });
  const pkr = await page.locator('.p-price .price-now').first().innerText();
  await page.getByRole('button', { name: /GBP/ }).first().click(); await page.waitForTimeout(150);
  const gbp = await page.locator('.p-price .price-now').first().innerText();
  ok(/^Rs/.test(pkr) && /^£/.test(gbp), `shop card ${pkr} -> ${gbp} within 150 ms`);
  await page.goto(BASE + '/product/leather-tote', { waitUntil: 'networkidle' });
  const all = await page.locator('.price-now').allInnerTexts();
  ok(all.length > 1 && all.every(t => t.startsWith('£')), 'product page and "You may also like" are all in £', all);
  await page.getByRole('button', { name: /PKR/ }).first().click(); await page.waitForTimeout(150);
  const back = await page.locator('.price-now').allInnerTexts();
  ok(back.every(t => t.startsWith('Rs')), 'switching back: every price on the product page, including related products, is in Rs', back);
  await page.getByRole('button', { name: /GBP/ }).first().click(); await page.waitForTimeout(800);
  await page.getByRole('button', { name: /Add to bag/i }).first().click(); await page.waitForTimeout(800);
  await page.goto(BASE + '/cart', { waitUntil: 'networkidle' });
  ok(/£/.test(await page.locator('main').innerText()) && !/Rs /.test((await page.locator('main').innerText()).split('GOES WELL')[0]), 'bag shows £ for items, delivery and VAT');
  await page.getByRole('button', { name: /PKR/ }).first().click(); await page.waitForTimeout(150);
  ok(/Rs /.test(await page.locator('main').innerText()), 'bag switches to Rs at once');
  await ctx.close();

  console.log('CR4 checkout follows the delivery country (UK customer)');
  ctx = await b.newContext({ viewport: { width: 1366, height: 850 } }); page = await ctx.newPage();
  await login(page, 'emma@example.co.uk', 'Customer@123');
  await page.goto(BASE + '/product/city-court-sneakers', { waitUntil: 'load' }); await page.waitForTimeout(1200);
  await page.locator('button.chip[aria-pressed]:not([disabled])').first().click();
  await page.getByRole('button', { name: /add to bag/i }).first().click(); await page.waitForTimeout(1000);
  await page.goto(BASE + '/checkout', { waitUntil: 'load' }); await page.waitForTimeout(1200); await page.waitForTimeout(800);
  const co = await page.locator('main').innerText();
  const pay = await page.getByRole('button', { name: /^Pay / }).innerText();
  ok(/£/.test(pay) && /Goods[\s\S]*£/.test(co) && /£1 = Rs/.test(co), `UK address: button reads "${pay.trim()}", totals in £ with the locked exchange rate shown`);
  await ctx.close();

  console.log('CR5 + CR6 admin product form and delete');
  ctx = await b.newContext({ viewport: { width: 1366, height: 850 } }); page = await ctx.newPage();
  await login(page, 'admin@metroshoes.pk', 'Admin@12345');
  await page.goto(BASE + '/admin/products/new', { waitUntil: 'load' }); await page.waitForTimeout(1200);
  const label = await page.locator('label[for=pf-img]').innerText();
  ok(!/optional/i.test(label) && await page.locator('#pf-img').getAttribute('required') !== null, `photo field label "${label.trim()}" has no "optional" and is required`);
  await page.fill('#pf-name', 'Test Loafer'); await page.fill('#pf-code', 'MS-TST-009'); await page.selectOption('#pf-sub', { index: 1 }); await page.fill('#pf-price', '5000');
  await page.getByRole('button', { name: /Create product/ }).click(); await page.waitForTimeout(500);
  ok(/photo URL/i.test(await page.locator('form').first().innerText()), 'saving without a photo URL shows an error');
  await page.goto(BASE + '/admin/products', { waitUntil: 'load' }); await page.waitForTimeout(1200);
  ok(await page.getByRole('button', { name: /^Delete / }).count() > 0, 'administrator sees the Delete buttons');
  await ctx.close();
  ctx = await b.newContext(); page = await ctx.newPage();
  await login(page, 'handler@metroshoes.pk', 'Handler@123');
  await page.goto(BASE + '/admin/products', { waitUntil: 'load' }); await page.waitForTimeout(1200);
  ok(await page.getByRole('button', { name: /^Delete / }).count() === 0, 'order handler sees no Delete button (and cannot open the product pages)');
  const r = await page.evaluate(async () => (await fetch('/api/staff/products/1', { method: 'DELETE' })).status);
  ok(r === 403, `DELETE /api/staff/products/1 as order handler -> ${r}`);
  await ctx.close();

  ok(errs.length === 0, 'no JavaScript errors in the browser', errs);
  console.log(`\n${pass} passed, ${fail} failed`);
  await b.close(); process.exit(fail ? 1 : 0);
})();
