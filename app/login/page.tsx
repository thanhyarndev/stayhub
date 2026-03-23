"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Building2, KeyRound, Mail, Loader2, ArrowRight } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (data.success) {
        window.location.href = "/";
      } else {
        alert(data.error);
        setLoading(false);
      }
    } catch (error) {
      console.error(error);
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen w-full bg-slate-50 items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl p-8 border border-black/[0.04] shadow-xl shadow-black/[0.02]">
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-blue-500 rounded-2xl flex items-center justify-center mb-4 transform -rotate-6 shadow-lg shadow-blue-500/20">
            <Building2 className="w-8 h-8 text-white transform rotate-6" />
          </div>
          <h1 className="text-2xl font-black text-slate-800 tracking-tight">StayHub.</h1>
          <p className="text-sm text-slate-500 font-medium">Đăng nhập tài khoản của bạn</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="text-[12px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 block">Email</label>
            <Input 
              type="email" 
              placeholder="admin@stayhub.vn" 
              required
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              icon={<Mail className="w-4 h-4" />}
            />
          </div>

          <div>
             <div className="flex justify-between items-center mb-1.5">
               <label className="text-[12px] font-bold uppercase tracking-wider text-slate-500">Mật khẩu</label>
             </div>
            <Input 
              type="password" 
              placeholder="••••••••" 
              required
              value={formData.password}
              onChange={(e) => setFormData({...formData, password: e.target.value})}
              icon={<KeyRound className="w-4 h-4" />}
            />
          </div>

          <Button type="submit" variant="primary" className="w-full h-12 text-[15px] mt-2" loading={loading}>
            <span>Đăng nhập</span>
            {!loading && <ArrowRight className="w-4 h-4 ml-2" />}
          </Button>
        </form>
      </div>
    </div>
  );
}
