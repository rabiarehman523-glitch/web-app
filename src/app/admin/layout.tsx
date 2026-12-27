import type { Metadata } from "next";
import { pageStaff } from "@/lib/auth";
import AdminShell from "@/components/AdminShell";
<<<<<<< HEAD
export const metadata: Metadata = { title: { default: "Staff portal", template: "%s | Metro Shoes staff" }, robots: { index: false, follow: false } };
=======
export const metadata: Metadata = { title: { default: "Staff portal", template: "%s | Maison Sole staff" }, robots: { index: false, follow: false } };
>>>>>>> accc24dde0b0520475d4f20ac1806e4d3ee735b7

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const u = await pageStaff("/admin");
  return <AdminShell role={u.role} name={u.fullName}>{children}</AdminShell>;
}
