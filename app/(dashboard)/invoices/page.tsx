"use client";

import { useEffect, useState } from "react";
import { Plus, ReceiptText, CheckCircle2, Trash2, CalendarDays, AlertTriangle } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Dialog } from "@/components/ui/Dialog";
import { numberToVietnameseText } from "@/lib/utils";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/Table";

interface Room {
  _id: string;
  name: string;
  status: string;
}

interface Invoice {
  _id: string;
  roomId?: Room;
  month: string;
  roomFee: number;
  electricityUsage?: number;
  electricityFee: number;
  waterUsage?: number;
  waterFee: number;
  serviceDetails?: { name: string; price: number; quantity: number }[];
  otherServicesFee: number;
  surchargeAmount?: number;
  surchargeNote?: string;
  totalAmount: number;
  status: "Đã thanh toán" | "Chưa thanh toán";
  createdAt: string;
}

export default function InvoicesPage() {
  const currentMonth = new Date().toISOString().slice(0, 7); // YYYY-MM
  
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  
  // Lọc theo tháng
  const [monthFilter, setMonthFilter] = useState(currentMonth);

  const [formData, setFormData] = useState({
    roomId: "",
    month: currentMonth,
    surchargeAmount: 0,
    surchargeNote: "",
  });

  const [previewData, setPreviewData] = useState<Invoice | null>(null);
  const [isPreviewing, setIsPreviewing] = useState(false);

  const parseNum = (val: string) => {
    const parsed = Number(val.replace(/\D/g, ''));
    return isNaN(parsed) ? 0 : parsed;
  };
  const formatNum = (val: number) => {
    if (val === 0) return "0";
    return new Intl.NumberFormat("en-US").format(val);
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const [roomsRes, invoicesRes] = await Promise.all([
        fetch("/api/rooms"),
        fetch(`/api/invoices?month=${monthFilter}`)
      ]);
      const roomsData = await roomsRes.json();
      const invoicesData = await invoicesRes.json();
      
      if (roomsData.success) {
        setRooms(roomsData.data);
      }
      if (invoicesData.success) {
        setInvoices(invoicesData.data);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [monthFilter]);

  const handlePreviewInvoice = async () => {
    if (!formData.roomId) return alert("Vui lòng chọn phòng!");
    setIsPreviewing(true);
    try {
      const res = await fetch("/api/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, preview: true }),
      });
      const data = await res.json();
      if (data.success) {
        setPreviewData(data.data);
      } else {
        alert(data.error);
        setPreviewData(null);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsPreviewing(false);
    }
  };

  const handleCreateInvoice = async () => {
    try {
      const res = await fetch("/api/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, preview: false }),
      });
      const data = await res.json();
      if (data.success) {
        setIsDialogOpen(false);
        setPreviewData(null);
        fetchData();
        setFormData(prev => ({ ...prev, surchargeAmount: 0, surchargeNote: "" }));
      } else {
        alert(data.error); 
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleMarkAsPaid = async (id: string) => {
    if (!confirm("Đánh dấu hóa đơn này là 'Đã thanh toán'?")) return;
    try {
      await fetch(`/api/invoices/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "Đã thanh toán" }),
      });
      fetchData();
    } catch (error) {
      console.error(error);
    }
  };

  const handleDelete = async (id: string, roomName: string) => {
    if (!confirm(`Xóa bỏ hóa đơn phòng ${roomName} tháng ${monthFilter}?`)) return;
    try {
      await fetch(`/api/invoices/${id}`, { method: "DELETE" });
      fetchData();
    } catch (error) {
      console.error(error);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(amount);
  };

  const activeRooms = rooms.filter(r => r.status === "Đang ở");

  const handleOpenDialog = () => {
    setPreviewData(null);
    if (activeRooms.length > 0 && !formData.roomId) {
      setFormData(prev => ({ ...prev, roomId: activeRooms[0]._id }));
    }
    setIsDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight mb-2">Quản lý Hóa đơn</h1>
          <div className="flex items-center gap-2">
            <CalendarDays className="w-4 h-4 text-slate-500" />
            <input 
              type="month" 
              value={monthFilter}
              onChange={(e) => {
                setMonthFilter(e.target.value);
                setFormData(prev => ({ ...prev, month: e.target.value }));
              }}
              className="bg-transparent text-sm font-semibold text-emerald-600 focus:outline-none"
            />
          </div>
        </div>
        
        <Button variant="primary" onClick={handleOpenDialog} disabled={activeRooms.length === 0}>
          <Plus className="w-4 h-4" /> Tạo hóa đơn
        </Button>
      </div>

      <GlassCard variant="raised" className="p-0 border-0 shadow-sm bg-white overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-500">Đang tải biểu mẫu...</div>
        ) : invoices.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center">
            <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mb-4">
              <ReceiptText className="w-8 h-8 text-emerald-400" />
            </div>
            <h3 className="text-lg font-semibold text-slate-800">Không có hóa đơn thu tiền</h3>
            <p className="text-sm text-slate-500 mt-1 mb-4">Chưa có hóa đơn nào được tạo trong tháng {monthFilter}. (Lưu ý: Bạn phải chốt điện/nước phòng đó trước khi có thể tính hóa đơn).</p>
            <Button variant="secondary" onClick={handleOpenDialog} disabled={activeRooms.length === 0}>
              <Plus className="w-4 h-4" /> Tính hóa đơn
            </Button>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Phòng</TableHead>
                <TableHead>Trạng thái</TableHead>
                <TableHead className="text-right">Tổng thanh toán</TableHead>
                <TableHead className="text-right">Chi tiết tính tiền</TableHead>
                <TableHead className="text-right">Hành động</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {invoices.map((inv) => (
                <TableRow key={inv._id}>
                  <TableCell>
                    <div className="font-bold text-[14px]">Phòng {inv.roomId?.name || "Đã xóa"}</div>
                  </TableCell>
                  <TableCell>
                    {inv.status === "Đã thanh toán" 
                      ? <StatusBadge status="ready" label="Đã thu tiền" className="bg-emerald-50 text-emerald-700" />
                      : <StatusBadge status="scanning" label="Chờ thanh toán" className="bg-amber-50 text-amber-700" />
                    }
                  </TableCell>
                  <TableCell className="text-right text-[15px] font-bold text-slate-800">
                    {formatCurrency(inv.totalAmount)}
                  </TableCell>
                  <TableCell className="text-right text-[11px] text-slate-500 leading-tight">
                     <div>Phòng: {formatCurrency(inv.roomFee)}</div>
                     <div>Điện{inv.electricityUsage ? ` (${inv.electricityUsage} kWh)` : ''}: {formatCurrency(inv.electricityFee)}</div>
                     <div>Nước{inv.waterUsage ? ` (${inv.waterUsage} m³)` : ''}: {formatCurrency(inv.waterFee)}</div>
                     {inv.serviceDetails && inv.serviceDetails.length > 0 && inv.serviceDetails.map((s, idx) => (
                        <div key={idx}>{s.name} x{s.quantity}: {formatCurrency(s.price * s.quantity)}</div>
                     ))}
                     {(!inv.serviceDetails || inv.serviceDetails.length === 0) && inv.otherServicesFee > 0 && <div>Dịch vụ: {formatCurrency(inv.otherServicesFee)}</div>}
                     {inv.surchargeAmount ? (
                        <div className="text-amber-600">Phụ thu: {formatCurrency(inv.surchargeAmount)} {inv.surchargeNote && `(${inv.surchargeNote})`}</div>
                     ) : null}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                       {inv.status !== "Đã thanh toán" && (
                          <Button variant="secondary" className="h-8 text-[12px] text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border-emerald-100 shadow-none px-3" onClick={() => handleMarkAsPaid(inv._id)}>
                            <CheckCircle2 className="w-3.5 h-3.5" /> Chốt đã thu
                          </Button>
                       )}
                      <Button variant="icon" className="w-8 h-8 hover:bg-red-50" onClick={() => handleDelete(inv._id, inv.roomId?.name || 'Unknown')}>
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </GlassCard>

      <Dialog 
        open={isDialogOpen} 
        onClose={() => setIsDialogOpen(false)} 
        title={`Tạo Hóa đơn thu tiền tháng ${monthFilter}`}
        description="Tính toán biên lai thu tiền dựa trên số liệu điện/nước tháng hiện hành."
        footer={
          <>
            {previewData ? (
               <Button variant="ghost" onClick={() => setPreviewData(null)}>Quay lại</Button>
            ) : (
               <Button variant="ghost" onClick={() => setIsDialogOpen(false)}>Hủy bỏ</Button>
            )}
            
            {previewData ? (
               <Button variant="primary" onClick={handleCreateInvoice}>Xác nhận & Tạo hóa đơn</Button>
            ) : (
               <Button variant="primary" onClick={handlePreviewInvoice} disabled={isPreviewing}>
                  {isPreviewing ? "Đang tính toán..." : "Xem trước hóa đơn"}
               </Button>
            )}
          </>
        }
      >
        <div className="space-y-4">
          {!previewData ? (
            <>
              <div className="p-3 bg-amber-50 text-amber-800 border border-amber-200 rounded-[10px] text-[12px] flex items-start gap-2">
                 <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                 <p>Bạn phải <b>chốt điện nước</b> cho phòng ở Tab "Chỉ số Điện Nước" trước khi có thể bấm tạo hóa đơn. Hệ thống sẽ tự động ghép các <b>Dịch vụ</b> mà khách đã đăng ký vào hóa đơn.</p>
              </div>

              <div>
                 <label className="text-[12px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 block">
                    Khách phòng
                 </label>
                 <select 
                    className="w-full h-11 px-3 text-[14px] font-bold bg-emerald-50 text-emerald-900 ring-1 ring-emerald-200 rounded-[6px] focus:outline-none focus:ring-2 focus:ring-primary/30"
                    value={formData.roomId}
                    onChange={(e) => setFormData({...formData, roomId: e.target.value})}
                 >
                    <option value="" disabled>-- Chọn phòng lập hóa đơn --</option>
                    {activeRooms.map(r => (
                      <option key={r._id} value={r._id}>Phòng {r.name}</option>
                    ))}
                 </select>
              </div>

              <div>
                 <label className="text-[12px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 block">
                   Tiền Phụ thu thêm (nếu có phát sinh)
                 </label>
                 <Input 
                   type="text" 
                   placeholder="VND" 
                   value={formatNum(formData.surchargeAmount)} 
                   onChange={(e) => setFormData({...formData, surchargeAmount: parseNum(e.target.value)})} 
                   helperText={`${numberToVietnameseText(formData.surchargeAmount)}. (Nhập 0 nếu không có phát sinh)`}
                 />
              </div>

              {formData.surchargeAmount > 0 && (
                <div>
                   <label className="text-[12px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 block">
                     Nội dung / Lý do phụ thu
                   </label>
                   <Input 
                     type="text" 
                     placeholder="Ví dụ: Tiền mua bóng đèn mới..." 
                     value={formData.surchargeNote} 
                     onChange={(e) => setFormData({...formData, surchargeNote: e.target.value})} 
                   />
                </div>
              )}
            </>
          ) : (
             <div className="border border-slate-200 rounded-xl bg-slate-50 p-4 space-y-4">
                <h3 className="text-center font-bold text-lg text-slate-800 border-b border-slate-200 pb-3">
                   Bản xem trước Hóa đơn
                </h3>
                <div className="space-y-2 text-[14px] text-slate-600">
                   <div className="flex justify-between items-center">
                      <span>Tiền phòng:</span>
                      <span className="font-semibold text-slate-800">{formatCurrency(previewData.roomFee)}</span>
                   </div>
                   <div className="flex justify-between items-center">
                      <span>Điện ({previewData.electricityUsage} kWh):</span>
                      <span className="font-semibold text-slate-800">{formatCurrency(previewData.electricityFee)}</span>
                   </div>
                   <div className="flex justify-between items-center">
                      <span>Nước ({previewData.waterUsage} m³):</span>
                      <span className="font-semibold text-slate-800">{formatCurrency(previewData.waterFee)}</span>
                   </div>
                   
                   {previewData.serviceDetails && previewData.serviceDetails.length > 0 && (
                      <div className="pt-2 border-t border-slate-200/50 mt-2">
                         <div className="font-medium text-[12px] text-slate-400 mb-1 uppercase tracking-wider">Dịch vụ cố định</div>
                         {previewData.serviceDetails.map((s, i) => (
                           <div key={i} className="flex justify-between items-center pl-2">
                              <span>- {s.name} (x{s.quantity}):</span>
                              <span className="font-semibold text-slate-800">{formatCurrency(s.price * s.quantity)}</span>
                           </div>
                         ))}
                      </div>
                   )}

                   {previewData.surchargeAmount ? (
                      <div className="pt-2 border-t border-slate-200/50 mt-2">
                         <div className="flex justify-between items-start text-amber-700">
                            <span className="pr-4">Phụ thu phát sinh:
                               <div className="text-[11px] opacity-80 mt-0.5">{previewData.surchargeNote}</div>
                            </span>
                            <span className="font-semibold">{formatCurrency(previewData.surchargeAmount)}</span>
                         </div>
                      </div>
                   ) : null}
                </div>
                
                <div className="flex justify-between items-center pt-3 border-t border-slate-300">
                   <span className="font-bold text-[16px] text-slate-900">TỔNG CỘNG:</span>
                   <span className="font-bold text-[18px] text-emerald-600">{formatCurrency(previewData.totalAmount)}</span>
                </div>
             </div>
          )}
        </div>
      </Dialog>
    </div>
  );
}
