"use client";

import { useEffect, useState } from "react";
import { Plus, Zap, Droplets, Trash2, CalendarDays } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Dialog } from "@/components/ui/Dialog";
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

interface MeterReading {
  _id: string;
  roomId?: Room; // from populate
  month: string;
  electricityOld: number;
  electricityNew: number;
  waterOld: number;
  waterNew: number;
  createdAt: string;
}

export default function MetersPage() {
  const currentMonth = new Date().toISOString().slice(0, 7); // YYYY-MM
  
  const [readings, setReadings] = useState<MeterReading[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  
  // Lọc theo tháng
  const [monthFilter, setMonthFilter] = useState(currentMonth);

  // Form State
  const [formData, setFormData] = useState({
    roomId: "",
    month: currentMonth,
    electricityOld: 0,
    electricityNew: 0,
    waterOld: 0,
    waterNew: 0,
  });

  const fetchRooms = async () => {
    try {
      const res = await fetch("/api/rooms");
      const data = await res.json();
      if (data.success) {
        setRooms(data.data);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const fetchReadings = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/meters?month=${monthFilter}`);
      const data = await res.json();
      if (data.success) {
        setReadings(data.data);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  useEffect(() => {
    fetchReadings();
  }, [monthFilter]);

  const handleCreateReading = async () => {
    if (!formData.roomId) return alert("Vui lòng chọn phòng!");
    
    // Validate logic ngay trên frontend cho mượt
    if (formData.electricityNew < formData.electricityOld) {
      return alert("Chỉ số điện mới không được nhỏ hơn chỉ số cũ!");
    }
    if (formData.waterNew < formData.waterOld) {
      return alert("Chỉ số nước mới không được nhỏ hơn chỉ số cũ!");
    }

    try {
      const res = await fetch("/api/meters", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (data.success) {
        setIsDialogOpen(false);
        fetchReadings();
        // Reset form
        setFormData(prev => ({ 
          ...prev, 
          electricityOld: 0, electricityNew: 0, waterOld: 0, waterNew: 0 
        }));
      } else {
        alert(data.error);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleDelete = async (id: string, roomName: string) => {
    if (!confirm(`Xóa bản ghi chỉ số phòng ${roomName} tháng ${monthFilter}?`)) return;
    try {
      await fetch(`/api/meters/${id}`, { method: "DELETE" });
      fetchReadings();
    } catch (error) {
      console.error(error);
    }
  };

  // Chỉ lấy những phòng "Đang ở" để ghi điện nước
  const activeRooms = rooms.filter(r => r.status === "Đang ở");

  const handleOpenDialog = () => {
    if (activeRooms.length > 0 && !formData.roomId) {
      setFormData(prev => ({ ...prev, roomId: activeRooms[0]._id }));
    }
    setIsDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight mb-2">Chỉ số Điện / Nước</h1>
          <div className="flex items-center gap-2">
            <CalendarDays className="w-4 h-4 text-slate-500" />
            <input 
              type="month" 
              value={monthFilter}
              onChange={(e) => {
                setMonthFilter(e.target.value);
                setFormData(prev => ({ ...prev, month: e.target.value }));
              }}
              className="bg-transparent text-sm font-semibold text-blue-600 focus:outline-none"
            />
          </div>
        </div>
        
        <Button variant="primary" onClick={handleOpenDialog} disabled={activeRooms.length === 0}>
          <Plus className="w-4 h-4" /> Ghi chỉ số mới
        </Button>
      </div>
      
      {activeRooms.length === 0 && !loading && (
        <div className="bg-slate-100 text-slate-600 p-4 rounded-xl text-sm">
          Không có phòng nào đang có người ở để ghi chỉ số.
        </div>
      )}

      <GlassCard variant="raised" className="p-0 border-0 shadow-sm bg-white overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-500">Đang tải dữ liệu...</div>
        ) : readings.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center">
            <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mb-4">
              <Zap className="w-8 h-8 text-blue-400" />
            </div>
            <h3 className="text-lg font-semibold text-slate-800">Chưa chốt sổ tháng này</h3>
            <p className="text-sm text-slate-500 mt-1 mb-4">Hãy ghi chỉ số điện nước để có cơ sở tính hóa đơn.</p>
            <Button variant="secondary" onClick={handleOpenDialog} disabled={activeRooms.length===0}>
              <Plus className="w-4 h-4" /> Bắt đầu ghi
            </Button>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Phòng</TableHead>
                <TableHead className="text-center">Số Điện (kWh)</TableHead>
                <TableHead className="text-center">Số Nước (m³)</TableHead>
                <TableHead className="text-right">Ngày chốt</TableHead>
                <TableHead className="text-right">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {readings.map((r) => {
                const elecUsed = r.electricityNew - r.electricityOld;
                const waterUsed = r.waterNew - r.waterOld;

                return (
                  <TableRow key={r._id}>
                    <TableCell>
                      <div className="font-bold text-[14px]">Phòng {r.roomId?.name || "Đã xóa"}</div>
                    </TableCell>
                    <TableCell>
                       <div className="flex flex-col items-center justify-center">
                         <div className="flex items-center gap-1 text-[13px] font-semibold text-amber-600">
                            <Zap className="w-3.5 h-3.5" /> Dùng {elecUsed}
                         </div>
                         <div className="text-[11px] text-slate-500 mt-1">({r.electricityOld} → {r.electricityNew})</div>
                       </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col items-center justify-center">
                         <div className="flex items-center gap-1 text-[13px] font-semibold text-blue-600">
                            <Droplets className="w-3.5 h-3.5" /> Dùng {waterUsed}
                         </div>
                         <div className="text-[11px] text-slate-500 mt-1">({r.waterOld} → {r.waterNew})</div>
                       </div>
                    </TableCell>
                    <TableCell className="text-right font-medium text-[13px] text-slate-600">
                      {new Date(r.createdAt).toLocaleDateString("vi-VN")}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="icon" className="w-8 h-8 hover:bg-red-50" onClick={() => handleDelete(r._id, r.roomId?.name || 'Unknown')}>
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </GlassCard>

      <Dialog 
        open={isDialogOpen} 
        onClose={() => setIsDialogOpen(false)} 
        title={`Chốt điện/nước tháng ${monthFilter}`}
        description="Nhập chỉ số tháng hiện tại."
        footer={
          <>
            <Button variant="ghost" onClick={() => setIsDialogOpen(false)}>Hủy</Button>
            <Button variant="primary" onClick={handleCreateReading}>Lưu chỉ số</Button>
          </>
        }
      >
        <div className="space-y-5 max-h-[60vh] overflow-y-auto px-1 py-1">
          <div>
            <label className="text-[12px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 block">
              Phòng
            </label>
            <select 
              className="w-full h-11 px-3 text-[14px] font-bold bg-black/[0.03] ring-1 ring-black/[0.12] rounded-[6px] focus:outline-none focus:ring-2 focus:ring-primary/30"
              value={formData.roomId}
              onChange={(e) => setFormData({...formData, roomId: e.target.value})}
            >
              <option value="" disabled>-- Chọn phòng --</option>
              {activeRooms.map(r => (
                <option key={r._id} value={r._id}>Phòng {r.name}</option>
              ))}
            </select>
          </div>

          <div className="p-4 bg-amber-50/50 rounded-xl border border-amber-100 space-y-3">
             <div className="flex items-center gap-2 mb-2 text-amber-700 font-bold text-[13px] uppercase">
                <Zap className="w-4 h-4" /> Chỉ số điện (kWh)
             </div>
             <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[11px] text-slate-500 mb-1 block">Số cũ</label>
                  <Input type="number" value={formData.electricityOld} onChange={(e) => setFormData({...formData, electricityOld: Number(e.target.value)})} />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-700 mb-1 block">Số mới</label>
                  <Input type="number" value={formData.electricityNew} onChange={(e) => setFormData({...formData, electricityNew: Number(e.target.value)})} />
                </div>
             </div>
          </div>

          <div className="p-4 bg-blue-50/50 rounded-xl border border-blue-100 space-y-3">
             <div className="flex items-center gap-2 mb-2 text-blue-700 font-bold text-[13px] uppercase">
                <Droplets className="w-4 h-4" /> Chỉ số nước (m³)
             </div>
             <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[11px] text-slate-500 mb-1 block">Số cũ</label>
                  <Input type="number" value={formData.waterOld} onChange={(e) => setFormData({...formData, waterOld: Number(e.target.value)})} />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-700 mb-1 block">Số mới</label>
                  <Input type="number" value={formData.waterNew} onChange={(e) => setFormData({...formData, waterNew: Number(e.target.value)})} />
                </div>
             </div>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
