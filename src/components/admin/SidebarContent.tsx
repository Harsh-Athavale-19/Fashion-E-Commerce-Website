"use client";

import { useAdminMode } from "@/components/admin/AdminMode";
import { logout } from "@/server-actions/auth/logout";
import Link from "next/link";
import { FiBox, FiHome, FiLogOut, FiPackage, FiShoppingBag } from "react-icons/fi";
import { LuCirclePlus } from "react-icons/lu";

interface SidebarContentProps {
  pathname: string;
  closeSidebar: () => void;
}

const getNavigation = (base: string) => [
  {
    title: "MAIN",
    items: [
      {
        href: base,
        label: "Dashboard",
        icon: FiHome,
      },
    ],
  },
  {
    title: "CATALOG",
    items: [
      {
        href: `${base}/products`,
        label: "Products",
        icon: FiPackage,
      },

      {
        href: `${base}/add-product`,
        label: "Create Product",
        icon: LuCirclePlus,
      },
    ],
  },
  {
    title: "SALES",
    items: [
      {
        href: `${base}/orders`,
        label: "Orders",
        icon: FiBox,
      },
    ],
  },
];

export default function SidebarContent({
  pathname,
  closeSidebar,
}: SidebarContentProps) {
  const { demo, base } = useAdminMode();
  return (
    <>
      <div className="border-b border-border px-6 py-6">
        <Link href={base} className="text-2xl font-semibold">
          Admin Panel
        </Link>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto px-4 py-6">
        {getNavigation(base).map((section) => (
          <div key={section.title} className="mb-8">
            <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {section.title}
            </p>
            <div className="space-y-1">
              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <Link
                    href={item.href}
                    key={item.href}
                    onClick={() => closeSidebar()}
                    className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition  ${isActive ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-surface hover:text-foreground"} `}
                  >
                    <Icon size={18} />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Bottom */}

      <div className="border-t border-border p-4">
        <Link
          href={"/shop"}
          className="mb-2 flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition hover:bg-surface"
        >
          <FiShoppingBag size={18} />
          View Shop
        </Link>

        {demo ? (
          <Link
            href="/"
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium text-destructive transition hover:bg-destructive/10"
          >
            <FiLogOut size={18} />
            Exit Demo
          </Link>
        ) : (
          <button onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium text-destructive transition hover:bg-destructive/10">
            <FiLogOut size={18} />
            Logout
          </button>
        )}
      </div>
    </>
  );
}
