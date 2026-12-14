import { AppShell } from "@/components/layout/AppShell/AppShell";

export default function DashboardLayout({ children }: LayoutProps<"/">) {
  return <AppShell>{children}</AppShell>;
}
