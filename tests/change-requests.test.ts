/**
 * Regression tests for the change requests made after the client review (see docs/CHANGELOG.md, "Metro Shoes update"):
 *   CR1 brand name Metro Shoes   CR5 photo URL required   CR6 delete = administrator only   CR4 currency conversion maths
 * (CR2 smaller cards, CR3 favourites without sign-in and the instant currency switch are checked in the browser: tests/ui/change-requests.cjs.)
 */
import { describe, it, expect, beforeAll } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ms-cr-'));
process.env.PGLITE_DIR = path.join(tmp, 'db');
process.env.LOG_DIR = path.join(tmp, 'logs');
delete process.env.DATABASE_URL;

import { db } from '../src/lib/db';
import type { SessionUser } from '../src/lib/auth';
import { saveProduct, deleteProduct } from '../src/lib/adminCatalog';
import { pkrToGbp } from '../src/lib/money';

const userBy = async (email: string): Promise<SessionUser> => {
  const r = (await (await db()).query<any>(`select * from users where email = $1`, [email])).rows[0];
  return { id: r.id, email: r.email, fullName: r.full_name, mobile: r.mobile, region: r.region, role: r.role, emailVerified: r.email_verified, storeCreditPkr: r.store_credit_pkr };
};
let admin: SessionUser, handler: SessionUser, warehouse: SessionUser, customer: SessionUser;
let subId: number;
const good = (code: string) => ({ name: 'Test Loafer', code, subcategoryId: subId, description: 'x', pricePkr: 5000, salePricePkr: null, material: '', imageUrl: 'https://example.com/loafer.jpg', isReturnable: true });

beforeAll(async () => {
  const d = await db();
  [admin, handler, warehouse, customer] = await Promise.all(['admin@metroshoes.pk', 'handler@metroshoes.pk', 'warehouse@metroshoes.pk', 'ayesha@example.com'].map(userBy));
  subId = (await d.query<any>(`select id from subcategories limit 1`)).rows[0].id;
});

describe('CR1 - brand name', () => {
  it('uses Metro Shoes everywhere a visitor can see it (logo file, staff demo logins)', () => {
    expect(fs.readFileSync('public/logo.svg', 'utf8')).toContain('Metro');
    expect(fs.readFileSync('public/logo.svg', 'utf8')).not.toMatch(/Maison/i);
    expect(admin.email).toBe('admin@metroshoes.pk');
  });
  it('renames older @maisonsole.pk staff accounts once, and leaves customers alone', async () => {
    const d = await db();
    await d.query(`update users set email = 'old@maisonsole.pk' where id = $1`, [warehouse.id]);
    await d.query(`update users set email = 'cust@maisonsole.pk' where id = $1`, [customer.id]);
    await d.query(`delete from settings where key = 'brand_emails_v1'`);
    const { ensureSchemaAndSeed } = await import('../src/lib/seed');
    await ensureSchemaAndSeed(d);
    expect((await d.query<any>(`select email from users where id = $1`, [warehouse.id])).rows[0].email).toBe('old@metroshoes.pk');
    expect((await d.query<any>(`select email from users where id = $1`, [customer.id])).rows[0].email).toBe('cust@maisonsole.pk');
    await ensureSchemaAndSeed(d); // second run changes nothing
    expect((await d.query(`select 1 from settings where key = 'brand_emails_v1'`)).rowCount).toBe(1);
    await d.query(`update users set email = 'warehouse@metroshoes.pk' where id = $1`, [warehouse.id]);
    await d.query(`update users set email = 'ayesha@example.com' where id = $1`, [customer.id]);
  });
});

describe('CR5 - the photo URL is required when adding a product', () => {
  it('rejects a missing, blank or non-https photo URL', async () => {
    for (const imageUrl of [undefined, '', '   ', 'http://example.com/a.jpg', 'not a url']) {
      await expect(saveProduct(admin, null, { ...good('MS-TST-001'), imageUrl })).rejects.toBeTruthy();
    }
    const d = await db();
    expect((await d.query(`select 1 from products where code = 'MS-TST-001'`)).rowCount).toBe(0);
  });
  it('accepts a product with an https photo URL', async () => {
    const r = await saveProduct(admin, null, good('MS-TST-002'));
    expect(r.id).toBeGreaterThan(0);
  });
});

describe('CR6 - delete is for administrators only', () => {
  it('refuses the order handler, the warehouse and customers', async () => {
    const { id } = await saveProduct(admin, null, good('MS-TST-003'));
    for (const who of [handler, warehouse, customer]) {
      await expect(deleteProduct(who, id)).rejects.toMatchObject({ status: 403 });
    }
    const d = await db();
    expect((await d.query(`select 1 from products where id = $1`, [id])).rowCount).toBe(1);
  });
  it('lets the administrator delete a product that was never ordered', async () => {
    const { id } = await saveProduct(admin, null, good('MS-TST-004'));
    expect(await deleteProduct(admin, id)).toEqual({ deleted: true, discontinued: false });
    const d = await db();
    expect((await d.query(`select 1 from products where id = $1`, [id])).rowCount).toBe(0);
  });
  it('discontinues (instead of erasing) a product that is on past orders', async () => {
    const d = await db();
    const used = (await d.query<any>(`select product_id from order_items limit 1`)).rows[0].product_id;
    expect(await deleteProduct(admin, used)).toEqual({ deleted: false, discontinued: true });
    expect((await d.query<any>(`select status from products where id = $1`, [used])).rows[0].status).toBe('discontinued');
  });
  it('the products API route asks for the administrator role on DELETE', () => {
    const src = fs.readFileSync('src/app/api/staff/products/[id]/route.ts', 'utf8');
    expect(src).toMatch(/DELETE[\s\S]*requireRole\("admin"\)/);
  });
});

describe('CR4 - currency conversion done in the browser matches the server', () => {
  it('converts per unit and rounds half-up, with the 2% margin', () => {
    expect(pkrToGbp(12000, 375, 1.02)).toBe(32.64);
    expect(pkrToGbp(8500, 375, 1.02)).toBe(23.12);
    expect(pkrToGbp(0, 375, 1.02)).toBe(0);
  });
});
