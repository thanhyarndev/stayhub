"use client";

import { useEffect, useState } from "react";
import { Settings2, Plus, X, Save, Zap, Droplets } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { numberToVietnameseText } from "@/lib/utils";

interface Setting {
  electricityPrice: number;
  waterPrice: number;
  amenities: string[];
  extraServices: { name: string, defaultPrice: number, unit: string }[];
}

export default function SettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState<Setting>({
    electricityPrice: 3500,
    waterPrice: 20000,
    amenities: [],
    extraServices: []
  });
  const [newTag, setNewTag] = useState("");
  const [newService, setNewService] = useState({ name: "", defaultPrice: 0, unit: "Phòng" });

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/settings");
      const data = await res.json();
      if (data.success && data.data) {
        setFormData({
          electricityPrice: data.data.electricityPrice,
          waterPrice: data.data.waterPrice,
          amenities: data.data.amenities || [],
          extraServices: data.data.extraServices || []
        });
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (data.success) {
        alert("Đã lưu cấu hình thành công!");
      } else {
        alert(data.error);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  const handleAddTag = () => {
    if (!newTag.trim()) return;
    if (formData.amenities.includes(newTag.trim())) {
      return alert("Tiện ích này đã tồn tại!");
    }
    setFormData(prev => ({
      ...prev,
      amenities: [...prev.amenities, newTag.trim()]
    }));
    setNewTag("");
  };

  const handleRemoveTag = (tag: string) => {
    setFormData(prev => ({
      ...prev,
      amenities: prev.amenities.filter(a => a !== tag)
    }));
  };

  const handleAddService = () => {
    if (!newService.name.trim() || newService.defaultPrice < 0) return alert("Vui lòng nhập định dạng hợp lệ!");
    setFormData(prev => ({
      ...prev,
      extraServices: [...prev.extraServices, { ...newService, name: newService.name.trim() }]
    }));
    setNewService({ name: "", defaultPrice: 0, unit: "Phòng" });
  };

  const handleRemoveService = (idx: number) => {
    setFormData(prev => ({
       ...prev,
       extraServices: prev.extraServices.filter((_, i) => i !== idx)
    }));
  };

  const parseNum = (val: string) => {
    const parsed = Number(val.replace(/\D/g, ''));
    return isNaN(parsed) ? 0 : parsed;
  };

  const formatNum = (val: number) => {
    if (val === 0) return "0";
    return new Intl.NumberFormat("en-US").format(val);
  };

  if (loading) {
    return <div className="p-12 text-center text-slate-500">Đang tải cấu hình...</div>;
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center">
          <Settings2 className="w-5 h-5" />
        </div>
        <div>
           <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Cài đặt chung</h1>
           <p className="text-sm text-slate-500">Tùy biến các tham số hệ thống trọ</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Đơn giá dịch vụ */}
        <GlassCard variant="raised" className="border-0 shadow-sm bg-white p-6">
          <h2 className="text-lg font-bold text-slate-800 mb-4 border-b border-slate-100 pb-2">Đơn giá Thu Tiền</h2>
          
          <div className="space-y-5">
            <div>
              <label className="text-[12px] font-bold uppercase tracking-wider text-amber-600 flex items-center gap-1.5 mb-1.5">
                <Zap className="w-4 h-4" /> Đơn giá Điện (VNĐ/kWh)
              </label>
              <Input 
                type="text" 
                value={formatNum(formData.electricityPrice)} 
                onChange={(e) => setFormData({...formData, electricityPrice: parseNum(e.target.value)})} 
                helperText={numberToVietnameseText(formData.electricityPrice)}
              />
            </div>

            <div>
              <label className="text-[12px] font-bold uppercase tracking-wider text-blue-600 flex items-center gap-1.5 mb-1.5">
                <Droplets className="w-4 h-4" /> Đơn giá Nước (VNĐ/m³)
              </label>
              <Input 
                type="text" 
                value={formatNum(formData.waterPrice)} 
                onChange={(e) => setFormData({...formData, waterPrice: parseNum(e.target.value)})} 
                helperText={numberToVietnameseText(formData.waterPrice)}
              />
            </div>
          </div>
        </GlassCard>

        {/* Cấu hình Tags */}
        <GlassCard variant="raised" className="border-0 shadow-sm bg-white p-6 flex flex-col">
          <h2 className="text-lg font-bold text-slate-800 mb-4 border-b border-slate-100 pb-2">Bộ thẻ Tiện Ích Phòng (Tags)</h2>
          
          <div className="flex-1">
             <div className="flex flex-wrap gap-2 mb-4">
                {formData.amenities.map(tag => (
                  <div key={tag} className="flex items-center gap-1 bg-slate-100 text-slate-700 font-medium px-3 py-1.5 rounded-full text-sm border border-slate-200">
                    <span>{tag}</span>
                    <button onClick={() => handleRemoveTag(tag)} className="w-4 h-4 bg-slate-200 hover:bg-red-200 hover:text-red-700 rounded-full flex items-center justify-center text-slate-500 transition-colors ml-1">
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
                {formData.amenities.length === 0 && <p className="text-sm text-slate-400 italic">Chưa có tiện ích nào.</p>}
             </div>
          </div>

          <div className="mt-auto pt-4 border-t border-slate-100">
             <label className="text-[12px] font-bold text-slate-500 mb-2 block">Thêm thẻ mới</label>
             <div className="flex gap-2">
                <Input 
                  placeholder="VD: Cửa vân tay..." 
                  value={newTag} 
                  onChange={(e) => setNewTag(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddTag()}
                />
                <Button variant="secondary" onClick={handleAddTag}>
                  <Plus className="w-4 h-4" /> Thêm
                </Button>
             </div>
          </div>
        </GlassCard>
      </div>

      {/* Cấu hình Các Dịch Vụ Khác */}
      <GlassCard variant="raised" className="border-0 shadow-sm bg-white p-6 mt-6">
         <h2 className="text-lg font-bold text-slate-800 mb-4 border-b border-slate-100 pb-2">Các Dịch Vụ Thu Bổ Sung (Rác, Wifi, Giữ xe...)</h2>
         <p className="text-[13px] text-slate-500 mb-4">Danh sách dịch vụ này sẽ hiển thị lúc bạn <b>Lập Hợp Đồng Khách Thuê</b>. Mỗi phòng sẽ chọn các dịch vụ và hệ thống tự động cộng dồn hóa đơn hàng tháng.</p>
         
         <div className="space-y-4 mb-6">
            <div className="grid grid-cols-12 gap-4 text-[12px] font-bold uppercase text-slate-400 px-2">
               <div className="col-span-5">Tên Dịch Vụ</div>
               <div className="col-span-3">Đơn Giá Mặc Định</div>
               <div className="col-span-3">Tính Theo / Đơn Vị</div>
               <div className="col-span-1">Xóa</div>
            </div>
            {formData.extraServices.map((srv, idx) => (
               <div key={idx} className="grid grid-cols-12 gap-4 items-center bg-slate-50 border border-slate-200 p-2 rounded-xl">
                  <div className="col-span-5 font-bold text-[14px] px-2 text-slate-700">{srv.name}</div>
                  <div className="col-span-3">
                     <Input 
                        type="text" 
                        value={formatNum(srv.defaultPrice)} 
                        onChange={(e) => {
                           const val = parseNum(e.target.value);
                           const updated = [...formData.extraServices];
                           updated[idx].defaultPrice = val;
                           setFormData({...formData, extraServices: updated});
                        }} 
                     />
                  </div>
                  <div className="col-span-3">
                     <select 
                        className="w-full h-11 px-3 text-[14px] font-medium bg-white ring-1 ring-slate-200 rounded-[6px]"
                        value={srv.unit}
                        onChange={(e) => {
                           const updated = [...formData.extraServices];
                           updated[idx].unit = e.target.value;
                           setFormData({...formData, extraServices: updated});
                        }}
                     >
                        <option value="Phòng">Trọn gói / Phòng</option>
                        <option value="Chiếc">Tính theo Chiếc (Vd: Xe)</option>
                        <option value="Người">Tính theo Người</option>
                        <option value="Khối">Tính Khuân m³/Khối</option>
                     </select>
                  </div>
                  <div className="col-span-1 text-center">
                     <Button variant="icon" className="w-8 h-8 text-red-500 hover:bg-red-100" onClick={() => handleRemoveService(idx)}>
                        <X className="w-4 h-4" />
                     </Button>
                  </div>
               </div>
            ))}
         </div>

         <div className="border border-dashed border-slate-300 rounded-xl p-4 bg-slate-50/50">
            <h3 className="text-[12px] font-bold text-slate-500 mb-3 uppercase tracking-wider">Thêm dịch vụ mới vào danh mục:</h3>
            <div className="flex items-end gap-3">
               <div className="flex-1">
                  <Input placeholder="Tên dịch vụ (VD: Vệ sinh chung)" value={newService.name} onChange={(e) => setNewService({...newService, name: e.target.value})} />
               </div>
               <div className="w-48">
                  <Input type="text" placeholder="Đơn giá (VNĐ)" value={formatNum(newService.defaultPrice)} onChange={(e) => setNewService({...newService, defaultPrice: parseNum(e.target.value)})} />
               </div>
               <div className="w-48">
                  <select 
                     className="w-full h-11 px-3 text-[14px] font-medium bg-white ring-1 ring-slate-200 rounded-[6px]"
                     value={newService.unit}
                     onChange={(e) => setNewService({...newService, unit: e.target.value})}
                  >
                     <option value="Phòng">Trọn gói / Phòng</option>
                     <option value="Chiếc">Theo Chiếc</option>
                     <option value="Người">Theo Người</option>
                  </select>
               </div>
               <Button variant="secondary" className="h-11" onClick={handleAddService}>
                  <Plus className="w-4 h-4 mr-1" /> Tạo
               </Button>
            </div>
         </div>
      </GlassCard>

      <div className="flex justify-end pt-4">
        <Button variant="primary" size="lg" onClick={handleSave} loading={saving}>
           <Save className="w-4 h-4" /> Ghi nhận cài đặt
        </Button>
      </div>
    </div>
  );
}
