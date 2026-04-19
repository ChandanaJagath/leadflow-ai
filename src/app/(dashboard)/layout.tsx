import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { Sidebar } from "@/components/layout/sidebar";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  return (
    <div className="relative z-10 mx-auto flex min-h-screen max-w-[1400px] gap-6 px-4 py-8 lg:px-8">
      <Sidebar />
      <main className="min-w-0 flex-1">{children}</main>
    </div>
  );
}
