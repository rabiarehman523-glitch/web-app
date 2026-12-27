import fs from "node:fs";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";
const TYPES: Record<string, string> = { ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".avif": "image/avif" };

<<<<<<< HEAD
/**
 * Serves product photos from public/products, including ones downloaded after the server started.
 * `?w=480` asks for the small copy in public/products/t/ (about 25 KB instead of 150 KB) and falls back to the full photo when there is none.
 */
export async function GET(req: NextRequest, ctx: { params: Promise<{ file: string }> }) {
=======
/** Serves product photos from public/products, including ones downloaded after the server started. */
export async function GET(_req: NextRequest, ctx: { params: Promise<{ file: string }> }) {
>>>>>>> accc24dde0b0520475d4f20ac1806e4d3ee735b7
  const { file } = await ctx.params;
  const name = decodeURIComponent(file);
  const type = TYPES[path.extname(name).toLowerCase()];
  if (!type || !/^[A-Za-z0-9._ -]+$/.test(name) || name.includes("..")) return new NextResponse("Not found", { status: 404 });
  try {
<<<<<<< HEAD
    const dir = path.join(process.cwd(), "public", "products");
    let buf: Buffer | null = null;
    if (req.nextUrl.searchParams.get("w")) buf = await fs.promises.readFile(path.join(dir, "t", name)).catch(() => null);
    if (!buf) buf = await fs.promises.readFile(path.join(dir, name));
    return new NextResponse(new Uint8Array(buf), { headers: { "Content-Type": type, "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800", "X-Content-Type-Options": "nosniff" } });
=======
    const buf = await fs.promises.readFile(path.join(process.cwd(), "public", "products", name));
    return new NextResponse(new Uint8Array(buf), { headers: { "Content-Type": type, "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400", "X-Content-Type-Options": "nosniff" } });
>>>>>>> accc24dde0b0520475d4f20ac1806e4d3ee735b7
  } catch { return new NextResponse("Not found", { status: 404 }); }
}
