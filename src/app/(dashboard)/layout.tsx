import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Sidebar } from "@/components/layout/sidebar";
import { TopNav } from "@/components/layout/top-nav";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  return (
    <div className="min-h-screen">
      <Sidebar />
      <div className="pl-64 transition-all duration-300 max-md:pl-16">
        <TopNav />
        <main className="p-6">{children}</main>
      </div>
    </div>
  );
}
