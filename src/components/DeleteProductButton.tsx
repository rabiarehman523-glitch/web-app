"use client";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { api, ApiError } from "@/lib/apiClient";
import { useApp } from "./AppProvider";

/** Administrator-only control (the admin product pages themselves are administrator-only, and the API checks the role again). */
export default function DeleteProductButton({ id, name, redirectTo }: { id: number; name: string; redirectTo?: string }) {
  const router = useRouter(); const { toast, user } = useApp();
  if (user?.role !== "admin") return null;
  return (
    <button type="button" className="btn btn-outline btn-sm" style={{ color: "#a3231b" }} aria-label={`Delete ${name}`} onClick={async () => {
      if (!confirm(`Delete "${name}"? This cannot be undone.`)) return;
      try {
        const r = await api<{ deleted: boolean; discontinued: boolean }>(`/api/staff/products/${id}`, { method: "DELETE" });
        toast(r.deleted ? "Product deleted" : "This product is on past orders, so it was discontinued instead of deleted", "ok");
        if (redirectTo) router.push(redirectTo); else router.refresh();
      } catch (e) { toast(e instanceof ApiError ? e.message : "Could not delete the product", "err"); }
    }}><Trash2 size={15} aria-hidden="true" /> Delete</button>
  );
}
