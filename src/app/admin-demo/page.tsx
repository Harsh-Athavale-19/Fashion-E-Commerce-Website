import DashboardView from "@/components/admin/views/DashboardView";
import { demoStats } from "@/lib/demo-data";

export default function DemoDashboardPage() {
  return <DashboardView {...demoStats} />;
}
