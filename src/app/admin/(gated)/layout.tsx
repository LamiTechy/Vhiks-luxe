import { redirect } from "next/navigation";
import Link from "next/link";
import { requireAdmin } from "@/auth";
import { AdminNav } from "./AdminNav";

// requireAdmin() reads cookies — admin routes are always request-rendered.
export const instant = false;

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const gate = await requireAdmin();
  if (!gate.ok) redirect("/admin/login");

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 pb-16 pt-6 sm:px-8 lg:flex-row">
      <aside className="lg:w-52 lg:shrink-0">
        <Link
          href="/"
          className="label text-[10px] text-gold-deep dark:text-gold"
        >
          ← Vhiks Luxe
        </Link>
        <AdminNav />
      </aside>
      <main className="min-w-0 flex-1">{children}</main>
    </div>
  );
}
