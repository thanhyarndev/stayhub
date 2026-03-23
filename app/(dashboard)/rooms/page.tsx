"use client";

import { useEffect, useState } from "react";
import { Plus, Building2, Pencil, Trash2 } from "lucide-react";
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
  amenities: string[];
  status: "Trống" | "Đang ở" | "Đang sửa chữa";
  basePrice: number;
  baseCapacity: number;
  surchargePerPerson: number;
}

// Amenities are now fetched from /api/settings

export default function RoomsPage() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [availableAmenities, setAvailableAmenities] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [showTagInput, setShowTagInput] = useState(false);
  const [newTag, setNewTag] = useState("");
  
  // Form State
  const [formData, setFormData] = useState({
    name: "",
    status: "Trống",
    amenities: [] as string[],
    basePrice: 1500000,
    baseCapacity: 1,
    surchargePerPerson: 200000
  });

  const parseNum = (val: string) => {
    const parsed = Number(val.replace(/\D/g, ''));
    return isNaN(parsed) ? 0 : parsed;
  };
  const formatNum = (val: number) => {
    if (val === 0) return "0";
    return new Intl.NumberFormat("en-US").format(val);
  };

  const fetchRooms = async () => {
    setLoading(true);
    try {
      const [roomsRes, settingsRes] = await Promise.all([
        fetch("/api/rooms"),
        fetch("/api/settings")
      ]);
      const roomsData = await roomsRes.json();
      if (roomsData.success) {
        setRooms(roomsData.data);
      }
      
      const settingsData = await settingsRes.json();
      if (settingsData.success && settingsData.data) {
        setAvailableAmenities(settingsData.data.amenities || []);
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

  const handleCreateRoom = async () => {
    try {
      const res = await fetch("/api/rooms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (data.success) {
        setIsDialogOpen(false);
        fetchRooms();
        setFormData({ 
          name: "", status: "Trống", amenities: [], 
          basePrice: 1500000, baseCapacity: 1, surchargePerPerson: 200000 
        });
      } else {
        alert(data.error);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Bạn có chắc chắn muốn xóa phòng này?")) return;
    try {
      await fetch(`/api/rooms/${id}`, { method: "DELETE" });
      fetchRooms();
    } catch (error) {
      console.error(error);
    }
  };

  const toggleAmenity = (amenity: string) => {
    setFormData(prev => {
      const exists = prev.amenities.includes(amenity);
      if (exists) {
        return { ...prev, amenities: prev.amenities.filter(a => a !== amenity) };
      } else {
        return { ...prev, amenities: [...prev.amenities, amenity] };
      }
    });
  };

  const handleQuickCreateTag = async () => {
    const tag = newTag.trim();
    if (!tag) return;
    if (availableAmenities.includes(tag)) {
       alert("Thẻ này đã tồn tại!");
       return;
    }

    const updatedAmenities = [...availableAmenities, tag];
    
    // Cập nhật giao diện lập tức
    setAvailableAmenities(updatedAmenities);
    setFormData(prev => ({ ...prev, amenities: [...prev.amenities, tag] }));
    setNewTag("");
    setShowTagInput(false);

    // Lưu chìm xuống database Setting
    try {
      await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amenities: updatedAmenities })
      });
    } catch (e) {
      console.error("Lỗi khi lưu thẻ mới vào Setting:", e);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(amount);
  };

  const getStatusType = (status: string) => {
    switch(status) {
      case "Đang ở": return "connected";
      case "Trống": return "disconnected";
      case "Đang sửa chữa": return "scanning";
      default: return "ready";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Danh sách Phòng</h1>
        <Button variant="primary" onClick={() => setIsDialogOpen(true)}>
          <Plus className="w-4 h-4" /> Thêm phòng mới
        </Button>
      </div>

      <GlassCard variant="raised" className="p-0 border-0 shadow-sm bg-white overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-500">Đang tải dữ liệu...</div>
        ) : rooms.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
              <Building2 className="w-8 h-8 text-slate-400" />
            </div>
            <h3 className="text-lg font-semibold text-slate-800">Chưa có phòng nào</h3>
            <p className="text-sm text-slate-500 mt-1 mb-4">Hãy thêm phòng trọ đầu tiên của bạn vào hệ thống.</p>
            <Button variant="secondary" onClick={() => setIsDialogOpen(true)}>
              <Plus className="w-4 h-4" /> Thêm phòng
            </Button>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tên Phòng</TableHead>
                <TableHead>Trạng thái</TableHead>
                <TableHead>Tiện ích (Tags)</TableHead>
                <TableHead>Giới hạn người</TableHead>
                <TableHead className="text-right">Giá cơ bản</TableHead>
                <TableHead className="text-right">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rooms.map((room) => (
                <TableRow key={room._id}>
                  <TableCell className="font-bold text-[14px]">Phòng {room.name}</TableCell>
                  <TableCell>
                    <StatusBadge status={getStatusType(room.status) as any} label={room.status} />
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1 max-w-[200px]">
                      {room.amenities?.map((tag) => (
                        <span key={tag} className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded-[4px] text-[11px] font-semibold border border-slate-200">
                          {tag}
                        </span>
                      ))}
                      {(!room.amenities || room.amenities.length === 0) && <span className="text-slate-400 text-[11px] italic">Không có</span>}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-[12px] text-slate-700">Tiêu chuẩn: <b>{room.baseCapacity} người</b></div>
                    <div className="text-[11px] text-slate-500 mt-0.5">Vượt mức: {formatCurrency(room.surchargePerPerson || 0)}/người</div>
                  </TableCell>
                  <TableCell className="text-right font-semibold text-[14px]">
                    {formatCurrency(room.basePrice)}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="icon" className="w-8 h-8 hover:bg-red-50" onClick={() => handleDelete(room._id)}>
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
        title="Thêm phòng mới"
        description="Điền thông tin phòng để thêm vào hệ thống."
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setIsDialogOpen(false)}>Hủy</Button>
            <Button variant="primary" onClick={handleCreateRoom}>Lưu phòng</Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-[12px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 block">
                Tên phòng / Số phòng
              </label>
              <Input 
                placeholder="VD: 101, 102..." 
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
              />
            </div>
            <div>
              <label className="text-[12px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 block">
                Trạng thái
              </label>
              <select 
                className="w-full h-11 px-3 text-[14px] font-medium bg-black/[0.03] ring-1 ring-black/[0.12] rounded-[6px] focus:outline-none focus:ring-2 focus:ring-primary/30"
                value={formData.status}
                onChange={(e) => setFormData({...formData, status: e.target.value})}
              >
                <option value="Trống">Trống</option>
                <option value="Đang sửa chữa">Đang sửa chữa</option>
              </select>
            </div>
          </div>

          <div>
             <label className="text-[12px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 block">
                Phân loại thẻ (Tags tiện ích)
              </label>
              <div className="flex flex-wrap gap-2">
                {availableAmenities.map(amenity => (
                  <button
                    key={amenity}
                    onClick={() => toggleAmenity(amenity)}
                    className={`px-3 py-1.5 rounded-full text-[12px] font-semibold transition-colors border ${
                      formData.amenities.includes(amenity)
                        ? "bg-slate-800 text-white border-slate-800"
                        : "bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                    }`}
                  >
                    {amenity}
                  </button>
                ))}
                
                {/* Khu vực tạo thẻ nhanh */}
                {showTagInput ? (
                  <div className="flex items-center gap-1">
                    <input 
                       autoFocus
                       className="h-8 px-2 text-[12px] rounded-md border border-slate-300 focus:outline-none focus:ring-1 focus:ring-blue-500 w-32" 
                       placeholder="Nhập tên..." 
                       value={newTag}
                       onChange={(e) => setNewTag(e.target.value)}
                       onKeyDown={(e) => {
                          if (e.key === 'Enter') handleQuickCreateTag();
                          if (e.key === 'Escape') setShowTagInput(false);
                       }}
                       onBlur={() => {
                          if (newTag.trim()) handleQuickCreateTag();
                          else setShowTagInput(false);
                       }}
                    />
                  </div>
                ) : (
                  <button
                    onClick={() => setShowTagInput(true)}
                    className="px-3 py-1.5 rounded-full text-[12px] font-semibold transition-colors border border-dashed border-slate-300 text-slate-500 hover:border-slate-400 hover:text-slate-700 hover:bg-slate-50 flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Tạo thẻ nhanh
                  </button>
                )}

                {availableAmenities.length === 0 && !showTagInput && <p className="text-xs text-slate-400 italic">Chưa cấu hình tag nào.</p>}
              </div>
          </div>

          <div className="p-4 bg-slate-50/50 rounded-xl border border-slate-100 space-y-3">
             <div className="grid grid-cols-2 gap-4">
                 <div>
                    <label className="text-[12px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 block">
                      Giá thuê cơ bản (VNĐ)
                    </label>
                    <Input 
                      type="text"
                      placeholder="VD: 1,500,000" 
                      value={formatNum(formData.basePrice)}
                      onChange={(e) => setFormData({...formData, basePrice: parseNum(e.target.value)})}
                      helperText={numberToVietnameseText(formData.basePrice)}
                    />
                 </div>
                 <div>
                    <label className="text-[12px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 block">
                      Số người tiêu chuẩn
                    </label>
                    <Input 
                      type="number"
                      placeholder="VD: 1" 
                      value={formData.baseCapacity}
                      onChange={(e) => setFormData({...formData, baseCapacity: Number(e.target.value)})}
                    />
                 </div>
             </div>
             <div>
                <label className="text-[12px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 block">
                  Cộng thêm khi vượt số người (VNĐ)
                </label>
                <Input 
                  type="text"
                  placeholder="VD: 200,000" 
                  value={formatNum(formData.surchargePerPerson)}
                  onChange={(e) => setFormData({...formData, surchargePerPerson: parseNum(e.target.value)})}
                  helperText={numberToVietnameseText(formData.surchargePerPerson)}
                />
             </div>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
