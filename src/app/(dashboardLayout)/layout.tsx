import { StaffDashboardSidebar } from "@/components/dashboard/DashboardSidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-ui-page text-ui-primary md:flex-row">
      <StaffDashboardSidebar/>
      <main className="min-w-0 flex-1 bg-ui-page text-ui-primary">{children}</main>
    </div>
  );
}