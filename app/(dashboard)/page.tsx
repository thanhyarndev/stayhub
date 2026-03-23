import { BedDouble, Users, Wallet, AlertCircle, ReceiptText, Shield } from "lucide-react";
import { getUser } from "@/lib/auth-server";
import { redirect } from "next/navigation";
import dbConnect from "@/lib/db";
import { Tenant } from "@/models/Tenant";
import { Invoice } from "@/models/Invoice";
import { Room } from "@/models/Room";
import { TenantIssueForm } from "@/components/TenantIssueForm";

function LandlordDashboard() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-slate-800">Tổng quan hệ thống</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 bg-transparent lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
          <div className="p-4 bg-blue-50 text-blue-600 rounded-xl">
            <BedDouble className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Tổng số phòng</p>
            <h3 className="text-2xl font-bold text-slate-800">12</h3>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
          <div className="p-4 bg-emerald-50 text-emerald-600 rounded-xl">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Phòng có người</p>
            <h3 className="text-2xl font-bold text-slate-800">8</h3>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
          <div className="p-4 bg-amber-50 text-amber-600 rounded-xl">
            <Wallet className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Doanh thu tháng này</p>
            <h3 className="text-2xl font-bold text-slate-800">24.5M</h3>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
          <div className="p-4 bg-red-50 text-red-600 rounded-xl">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Hóa đơn chưa thu</p>
            <h3 className="text-2xl font-bold text-slate-800">3</h3>
          </div>
        </div>
      </div>

      <div className="mt-8 bg-white rounded-2xl shadow-sm border border-slate-100 p-6 min-h-[400px]">
        <h2 className="text-lg font-bold text-slate-800 mb-4">Biểu đồ doanh thu 6 tháng gần nhất</h2>
        <div className="flex items-center justify-center h-64 border-2 border-dashed border-slate-200 rounded-xl bg-slate-50">
          <p className="text-slate-400">Khu vực hiển thị biểu đồ</p>
        </div>
      </div>
    </div>
  );
}

// Hàm format tiền ở Server
const formatMoney = (val: number) => new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(val);

export default async function Home() {
  const user = await getUser();
  if (!user) redirect("/login");

  if (user.role === "LANDLORD") {
    return <LandlordDashboard />;
  }

  // LOGIC DÀNH CHO TENANT (Khách thuê)
  await dbConnect();
  
  // Tìm hợp đồng của khách dựa trên SDT
  const activeContract = await Tenant.findOne({ phoneNumber: user.phoneNumber, isActive: true }).populate({
    path: 'roomId',
    model: Room
  });
  
  let currentInvoice = null;
  let roomName = "Chưa nhận phòng";

  if (activeContract && activeContract.roomId) {
    roomName = `Phòng ${(activeContract.roomId as any).name}`;
    currentInvoice = await Invoice.findOne({ 
      roomId: activeContract.roomId._id 
    }).sort({ createdAt: -1 }); // Lấy hóa đơn mới nhất
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="bg-emerald-500 rounded-3xl p-8 text-white shadow-xl shadow-emerald-500/20 relative overflow-hidden">
         <div className="relative z-10">
           <h1 className="text-3xl font-black mb-2">Xin chào, {user.fullName}! 👋</h1>
           <p className="text-emerald-50 text-lg opacity-90">Chào mừng bạn trở lại không gian sống của mình.</p>
           
           <div className="mt-6 flex flex-wrap gap-4">
             <div className="bg-white/20 backdrop-blur-md px-4 py-2 rounded-xl flex items-center gap-2">
               <BedDouble className="w-5 h-5" />
               <span className="font-bold">{roomName}</span>
             </div>
             {activeContract && (
                <div className="bg-white/20 backdrop-blur-md px-4 py-2 rounded-xl flex items-center gap-2">
                  <Shield className="w-5 h-5" />
                  <span className="font-medium">Tiền cọc: {formatMoney(activeContract.depositAmount)}</span>
                </div>
             )}
           </div>
         </div>
      </div>

      {!activeContract ? (
         <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm text-center">
           <p className="text-slate-500">Hệ thống chưa tìm thấy hợp đồng thuê phòng nào gắn với số điện thoại của bạn.</p>
           <p className="text-slate-500">Vui lòng liên hệ chủ trọ để được cấp phòng.</p>
         </div>
      ) : (
         <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
               <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                 <ReceiptText className="w-6 h-6 text-blue-500" /> Hóa đơn gần nhất
               </h2>
               
               {!currentInvoice ? (
                 <p className="text-slate-500 italic">Chưa có hóa đơn nào được tạo cho phòng của bạn.</p>
               ) : (
                 <div className="space-y-4">
                    <div className="flex justify-between items-center pb-4 border-b border-slate-100">
                       <span className="text-slate-500 font-medium">Tháng thu</span>
                       <span className="font-bold text-slate-800">{currentInvoice.month}</span>
                    </div>
                    <div className="flex justify-between items-center pb-4 border-b border-slate-100">
                       <span className="text-slate-500 font-medium">Trạng thái</span>
                       <span className={`font-bold px-3 py-1 rounded-full text-[12px] ${
                         currentInvoice.status === "Đã thanh toán" 
                         ? "bg-emerald-100 text-emerald-700" 
                         : "bg-red-100 text-red-700"
                       }`}>
                         {currentInvoice.status}
                       </span>
                    </div>
                    <div className="flex justify-between items-end pt-2">
                       <span className="text-slate-500 font-bold uppercase text-sm">Tổng cần thanh toán</span>
                       <span className="text-3xl font-black text-blue-600">{formatMoney(currentInvoice.totalAmount)}</span>
                    </div>

                    {currentInvoice.status !== "Đã thanh toán" && (
                       <div className="mt-4 p-4 bg-blue-50 text-blue-800 rounded-xl text-sm leading-relaxed">
                          Vui lòng thanh toán hóa đơn sớm nhất có thể. Chi tiết điện nước có thể xem xin chủ trọ.
                       </div>
                    )}
                 </div>
               )}
            </div>

            <TenantIssueForm />
         </div>
      )}
    </div>
  );
}
