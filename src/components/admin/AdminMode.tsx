"use client";

import { createContext, useContext } from "react";

export const DEMO_MESSAGE = "Demo mode: sample data only, nothing is saved.";

type AdminMode = {
  /** true on /admin-demo: no login, no database, nothing is saved */
  demo: boolean;
  /** route prefix for links inside the admin UI */
  base: string;
};

// Default = the real admin, so /admin behaves exactly as before.
const AdminModeContext = createContext<AdminMode>({ demo: false, base: "/admin" });

export function AdminModeProvider({
  demo,
  base,
  children,
}: AdminMode & { children: React.ReactNode }) {
  return (
    <AdminModeContext.Provider value={{ demo, base }}>
      {children}
    </AdminModeContext.Provider>
  );
}

export const useAdminMode = () => useContext(AdminModeContext);
