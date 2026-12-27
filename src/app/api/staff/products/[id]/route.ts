import { route, json } from "@/lib/api";
import { requireRole } from "@/lib/auth";
<<<<<<< HEAD
import { saveProduct, deleteProduct } from "@/lib/adminCatalog";
export const PUT = route(async (req, { params }) => saveProduct(await requireRole("order_handler"), Number((await params).id), await json(req)));
/** Delete is for administrators only. */
export const DELETE = route(async (_req, { params }) => deleteProduct(await requireRole("admin"), Number((await params).id)));
=======
import { saveProduct } from "@/lib/adminCatalog";
export const PUT = route(async (req, { params }) => saveProduct(await requireRole("order_handler"), Number((await params).id), await json(req)));
>>>>>>> accc24dde0b0520475d4f20ac1806e4d3ee735b7
