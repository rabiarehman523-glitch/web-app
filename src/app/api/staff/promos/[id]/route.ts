import { route, json } from "@/lib/api";
import { requireRole } from "@/lib/auth";
import { deletePromo, savePromo } from "@/lib/adminSettings";
export const PUT = route(async (req, { params }) => { await savePromo(await requireRole("order_handler"), Number((await params).id), await json(req)); return { ok: true }; });
<<<<<<< HEAD
export const DELETE = route(async (_req, { params }) => deletePromo(await requireRole("admin"), Number((await params).id)));
=======
export const DELETE = route(async (_req, { params }) => deletePromo(await requireRole("order_handler"), Number((await params).id)));
>>>>>>> accc24dde0b0520475d4f20ac1806e4d3ee735b7
