import { Sidebar } from "@/components/Sidebar";
import { getUser } from "@/lib/auth-server";
import { redirect } from "next/navigation";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getUser();
  
  if (!user) {
    redirect("/login");
  }

  // Nếu là TENANT, chuyển hướng họ vào /tenant-dashboard 
  // thay vì cho phép lảng vảng ở các trang Quản lý chủ trọ
  // (trừ khi họ đang ở đúng trang dành cho họ)
  // Việc chuyển hướng này có thể làm ở mức độ Page.
  
  return (
    <div className="min-h-full flex bg-slate-50 text-slate-900 w-full">
      <Sidebar user={user} />
      <main className="flex-1 md:ml-64 p-6 min-h-screen">
        {children}
      </main>
    </div>
  );
}
