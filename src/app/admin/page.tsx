import DashboardView from "@/components/admin/views/DashboardView";
import { getDashboardStats } from "@/server-actions/admin/getDashboardStats";

export default async function DashboardPage() {
  const stats = await getDashboardStats();
  return <DashboardView {...stats} />;
}
