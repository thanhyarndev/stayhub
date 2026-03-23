"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  Home, 
  BedDouble, 
  Users, 
  Zap, 
  ReceiptText,
  Settings,
  LogOut,
  DoorOpen,
  Wrench
} from "lucide-react";

const navItems = [
  { name: "Tổng quan", href: "/", icon: Home },
  { name: "Phòng trọ", href: "/rooms", icon: BedDouble },
  { name: "Người thuê", href: "/tenants", icon: Users },
  { name: "Chỉ số Điện Nước", href: "/meters", icon: Zap },
  { name: "Hóa đơn", href: "/invoices", icon: ReceiptText },
  { name: "Yêu cầu & Sự cố", href: "/issues", icon: Wrench },
  { name: "Cài đặt chung", href: "/settings", icon: Settings },
];

interface User {
  fullName: string;
  email?: string;
  phoneNumber: string;
  role: string;
}

export function Sidebar({ user }: { user?: User }) {
  const pathname = usePathname();

  const isTenant = user?.role === 'TENANT';

  const tenantNavItems = [
    { name: "Phòng của tôi", href: "/", icon: Home },
  ];

  const displayNavItems = isTenant ? tenantNavItems : navItems;

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    window.location.href = '/login';
  };

  return (
    <aside className="w-64 bg-slate-900 h-screen text-slate-100 flex-col hidden md:flex fixed top-0 left-0">
      <div className="p-6">
        <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">StayHub.</h1>
        <p className="text-sm text-slate-400 mt-1">Quản lý trọ thông minh</p>
      </div>
      
      <nav className="flex-1 px-4 space-y-2 mt-4">
        {displayNavItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link 
              key={item.href} 
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition duration-200 ${
                isActive 
                ? "bg-blue-600 shadow-lg text-white" 
                : "text-slate-300 hover:bg-slate-800 hover:text-white"
              }`}
            >
              <item.icon className="w-5 h-5" />
              <span className="font-medium">{item.name}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-800">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg ${isTenant ? 'bg-emerald-600' : 'bg-blue-600'}`}>
              {user?.fullName?.charAt(0) || "U"}
            </div>
            <div>
              <p className="text-sm font-semibold truncate max-w-[100px]">{user?.fullName || "Khách"}</p>
              <p className="text-xs text-slate-400">{user?.role === 'LANDLORD' ? 'Admin' : 'Khách thuê'}</p>
            </div>
          </div>
          <button onClick={handleLogout} className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-red-400 transition-colors">
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>
    </aside>
  );
}
