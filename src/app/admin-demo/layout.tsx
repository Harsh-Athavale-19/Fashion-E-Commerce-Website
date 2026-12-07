import { AdminModeProvider } from "@/components/admin/AdminMode";
import AdminLayout from "@/components/layouts/AdminLayout";
import type { Metadata } from "next";
import Link from "next/link";
import { FiEye } from "react-icons/fi";

export const metadata: Metadata = {
  title: "Admin Panel Demo",
  robots: { index: false, follow: false },
};

/**
 * Public, read-only copy of the admin panel for portfolio visitors.
 * No login, no database: every page here reads sample data from lib/demo-data.
 */
export default function AdminDemoLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <AdminModeProvider demo base="/admin-demo">
      <AdminLayout>
        <div
          role="status"
          className="mb-6 flex items-start gap-3 rounded-2xl border border-gold/40 bg-gold/10 px-4 py-3 text-sm"
        >
          <FiEye size={18} className="mt-0.5 shrink-0 text-accent" />
          <p className="min-w-0">
            <span className="font-semibold">Admin panel demo.</span> This is the
            real admin UI with sample data. Nothing is saved.{" "}
            <Link href="/" className="font-medium text-accent hover:underline">
              Back to store
            </Link>
          </p>
        </div>
        {children}
      </AdminLayout>
    </AdminModeProvider>
  );
}
