"use client";

import { useEffect, useState } from "react";
import { Plus, Users, UserMinus, FileText, KeyRound, Lock, Unlock, Pencil } from "lucide-react";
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

interface Tenant {
  _id: string;
  fullName: string;
  identityCard: string;
  phoneNumber: string;
  hometown: string;
  depositAmount: number;
  contractStartDate: string;
  contractEndDate: string;
  membersCount: number;
  roomId?: Room; // from populate
  subscribedServices?: { name: string, price: number, quantity: number }[];
}

export default function TenantsPage() {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isAccountDialogOpen, setIsAccountDialogOpen] = useState(false);
  const [editTenantId, setEditTenantId] = useState<string | null>(null);
  
  // Form State
  const [formData, setFormData] = useState({
    roomId: "",
    fullName: "",
    identityCard: "",
    phoneNumber: "",
    hometown: "",
    contractStartDate: new Date().toISOString().split("T")[0],
    contractEndDate: new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().split("T")[0],
    depositAmount: 1500000,
    membersCount: 1,
  });

  const [accountFormData, setAccountFormData] = useState({
    fullName: "",
    phoneNumber: "",
    email: "",
    password: "",
    roomId: ""
  });
  const [roomUsers, setRoomUsers] = useState<any[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [availableServices, setAvailableServices] = useState<any[]>([]);
  const [selectedServices, setSelectedServices] = useState<{name: string, price: number, quantity: number}[]>([]);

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
      const [tenantsRes, roomsRes, settingsRes] = await Promise.all([
        fetch("/api/tenants"),
        fetch("/api/rooms"),
        fetch("/api/settings")
      ]);
      const tenantsData = await tenantsRes.json();
      const roomsData = await roomsRes.json();
      const settingsData = await settingsRes.json();
      
      if (tenantsData.success) setTenants(tenantsData.data);
      if (settingsData.success && settingsData.data) setAvailableServices(settingsData.data.extraServices || []);
      if (roomsData.success) {
        setRooms(roomsData.data);
        // Tự động set phòng mặc định cho form nếu có phòng trống
        const emptyRooms = roomsData.data.filter((r: Room) => r.status === "Trống");
        if (emptyRooms.length > 0) {
          setFormData(prev => ({ ...prev, roomId: emptyRooms[0]._id }));
        }
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSaveTenant = async () => {
    if (!formData.roomId) return alert("Vui lòng chọn phòng trống!");
    
    try {
      const payload = { ...formData, subscribedServices: selectedServices };
      const url = editTenantId ? `/api/tenants/${editTenantId}` : "/api/tenants";
      const method = editTenantId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.success) {
        setIsDialogOpen(false);
        fetchData(); // nạp lại data
      } else {
        alert(data.error);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleOpenCreate = () => {
    setEditTenantId(null);
    const emptyRooms = rooms.filter(r => r.status === "Trống");
    setFormData({
      roomId: emptyRooms.length > 0 ? emptyRooms[0]._id : "",
      fullName: "",
      identityCard: "",
      phoneNumber: "",
      hometown: "",
      contractStartDate: new Date().toISOString().split("T")[0],
      contractEndDate: new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().split("T")[0],
      depositAmount: 1500000,
      membersCount: 1,
    });
    setSelectedServices([]);
    setIsDialogOpen(true);
  };

  const handleOpenEdit = (tenant: Tenant) => {
    setEditTenantId(tenant._id);
    setFormData({
      roomId: tenant.roomId?._id || "",
      fullName: tenant.fullName,
      identityCard: tenant.identityCard,
      phoneNumber: tenant.phoneNumber,
      hometown: tenant.hometown,
      contractStartDate: new Date(tenant.contractStartDate).toISOString().split("T")[0],
      contractEndDate: new Date(tenant.contractEndDate).toISOString().split("T")[0],
      depositAmount: tenant.depositAmount,
      membersCount: tenant.membersCount,
    });
    setSelectedServices(tenant.subscribedServices || []);
    setIsDialogOpen(true);
  };

  const handleCreateAccount = async () => {
    if (!accountFormData.email || !accountFormData.password) return alert("Vui lòng điền Email và Mật khẩu!");
    
    try {
      const payload = {
         ...accountFormData,
         role: "TENANT"
      };
      
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.success) {
        alert("Đã tạo tài khoản thành công!");
        setAccountFormData(prev => ({ ...prev, email: "", password: "" }));
        fetchRoomUsers(accountFormData.roomId);
      } else {
        alert(data.error);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleOpenAccountManager = async (tenant: Tenant) => {
    if (!tenant.roomId?._id) return alert("Khách này chưa có phòng.");
    setAccountFormData({
       fullName: tenant.fullName,
       phoneNumber: tenant.phoneNumber,
       email: "",
       password: "",
       roomId: tenant.roomId._id
    });
    setIsAccountDialogOpen(true);
    await fetchRoomUsers(tenant.roomId._id);
  };

  const fetchRoomUsers = async (roomId: string) => {
    setLoadingUsers(true);
    try {
      const res = await fetch(`/api/users?roomId=${roomId}`);
      const data = await res.json();
      if (data.success) {
         setRoomUsers(data.data);
      }
    } catch (e) { console.error(e); }
    setLoadingUsers(false);
  };

  const toggleUserStatus = async (userId: string, currentStatus: boolean) => {
    try {
      await fetch(`/api/users/${userId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !currentStatus })
      });
      fetchRoomUsers(accountFormData.roomId);
    } catch (e) { console.error(e); }
  };

  const resetUserPassword = async (userId: string) => {
    const newPass = prompt("Nhập mật khẩu mới cho tài khoản này:");
    if (!newPass) return;
    try {
      await fetch(`/api/users/${userId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: newPass })
      });
      alert("Đã đặt lại mật khẩu thành công!");
    } catch (e) {
      console.error(e);
      alert("Lỗi khi reset mật khẩu");
    }
  };

  const handleCheckout = async (id: string, name: string) => {
    if (!confirm(`Xác nhận hủy hợp đồng và trả phòng của khách ${name}?`)) return;
    try {
      await fetch(`/api/tenants/${id}`, { method: "DELETE" });
      fetchData();
    } catch (error) {
      console.error(error);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(amount);
  };
  
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("vi-VN");
  };

  const emptyRooms = rooms.filter(r => r.status === "Trống");

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Quản lý khách thuê</h1>
        <Button variant="primary" onClick={handleOpenCreate} disabled={emptyRooms.length === 0}>
          <Plus className="w-4 h-4" /> Thêm hợp đồng mới
        </Button>
      </div>
      
      {emptyRooms.length === 0 && !loading && (
        <div className="bg-amber-50 text-amber-800 p-4 rounded-xl border border-amber-200 text-sm">
          <strong>Lưu ý:</strong> Hiện không còn phòng trống nào để thêm khách mới. Vui lòng dọn dẹp phòng trống trước.
        </div>
      )}

      <GlassCard variant="raised" className="p-0 border-0 shadow-sm bg-white overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-500">Đang tải dữ liệu...</div>
        ) : tenants.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
              <Users className="w-8 h-8 text-slate-400" />
            </div>
            <h3 className="text-lg font-semibold text-slate-800">Chưa có khách thuê nào</h3>
            <p className="text-sm text-slate-500 mt-1 mb-4">Lập hợp đồng để khách dọn vào phòng trống.</p>
            <Button variant="secondary" onClick={handleOpenCreate} disabled={emptyRooms.length===0}>
              <FileText className="w-4 h-4" /> Lập hợp đồng
            </Button>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Thông tin Khách</TableHead>
                <TableHead>Phòng</TableHead>
                <TableHead>Số lượng người</TableHead>
                <TableHead>Ngày Hết Hạn</TableHead>
                <TableHead className="text-right">Tiền cọc</TableHead>
                <TableHead className="text-right">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tenants.map((tenant) => (
                <TableRow key={tenant._id}>
                  <TableCell>
                    <div className="font-bold text-[14px]">{tenant.fullName}</div>
                    <div className="text-[12px] text-slate-500">{tenant.phoneNumber} - CCCD: {tenant.identityCard}</div>
                  </TableCell>
                  <TableCell>
                    <StatusBadge status="connected" label={`Phòng ${tenant.roomId?.name || 'Đã mất'}`} />
                  </TableCell>
                  <TableCell>
                    <div className="text-[13px] font-bold">{tenant.membersCount} người</div>
                  </TableCell>
                  <TableCell>
                    <div className="text-[13px] font-medium">{formatDate(tenant.contractEndDate)}</div>
                    <div className="text-[11px] text-slate-500">Từ: {formatDate(tenant.contractStartDate)}</div>
                  </TableCell>
                  <TableCell className="text-right font-semibold text-[14px]">
                    {formatCurrency(tenant.depositAmount)}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                       <Button variant="secondary" className="h-8 text-[12px] bg-emerald-50 text-emerald-600 hover:bg-emerald-100 border-emerald-100 shadow-none px-3" onClick={() => handleOpenEdit(tenant)}>
                         <Pencil className="w-3.5 h-3.5" /> Sửa
                       </Button>
                       <Button variant="secondary" className="h-8 text-[12px] bg-blue-50 text-blue-600 hover:bg-blue-100 border-blue-100 shadow-none px-3" onClick={() => handleOpenAccountManager(tenant)}>
                         <KeyRound className="w-3.5 h-3.5" /> Quản lý TK
                       </Button>
                       <Button variant="secondary" className="h-8 text-[12px] bg-red-50 text-red-600 hover:bg-red-100 border-red-100 shadow-none px-3" onClick={() => handleCheckout(tenant._id, tenant.fullName)}>
                         <UserMinus className="w-3.5 h-3.5" /> Trả phòng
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
        title={editTenantId ? "Chỉnh sửa Thông tin" : "Hợp đồng Khách Thuê"}
        description={editTenantId ? "Cập nhật thông tin khách và dịch vụ." : "Lập hợp đồng mới và bàn giao phòng cho khách."}
        footer={
          <>
            <Button variant="ghost" onClick={() => setIsDialogOpen(false)}>Hủy</Button>
            <Button variant="primary" onClick={handleSaveTenant}>{editTenantId ? "Lưu thay đổi" : "Xác nhận & Vào ở"}</Button>
          </>
        }
      >
        <div className="space-y-4 max-h-[60vh] overflow-y-auto px-1 py-1">
          <div>
            <label className="text-[12px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 block">
              Phòng cho thuê
            </label>
            <select 
              className="w-full h-11 px-3 text-[14px] font-medium bg-emerald-50 text-emerald-900 ring-1 ring-emerald-200 rounded-[6px] focus:outline-none focus:ring-2 focus:ring-primary/30"
              value={formData.roomId}
              onChange={(e) => setFormData({...formData, roomId: e.target.value})}
              disabled={!!editTenantId}
            >
              {editTenantId && rooms.find(r => r._id === formData.roomId) ? (
                 <option value={formData.roomId}>Phòng {rooms.find(r => r._id === formData.roomId)?.name}</option>
              ) : null}
              {emptyRooms.map(r => (
                <option key={r._id} value={r._id}>Phòng {r.name}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-[12px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 block">Họ và tên</label>
              <Input placeholder="Nguyễn Văn A" value={formData.fullName} onChange={(e) => setFormData({...formData, fullName: e.target.value})} />
            </div>
            <div>
              <label className="text-[12px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 block">Điện thoại</label>
              <Input placeholder="09xxxx..." value={formData.phoneNumber} onChange={(e) => setFormData({...formData, phoneNumber: e.target.value})} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
             <div>
              <label className="text-[12px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 block">Số CCCD</label>
              <Input placeholder="0012xxxxx" value={formData.identityCard} onChange={(e) => setFormData({...formData, identityCard: e.target.value})} />
            </div>
            <div>
              <label className="text-[12px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 block">Quê quán</label>
              <Input placeholder="Thành phố..." value={formData.hometown} onChange={(e) => setFormData({...formData, hometown: e.target.value})} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
             <div>
              <label className="text-[12px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 block">Ngày bắt đầu thuê</label>
              <Input type="date" value={formData.contractStartDate} onChange={(e) => setFormData({...formData, contractStartDate: e.target.value})} />
            </div>
            <div>
              <label className="text-[12px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 block">Ngày hết hạn ⏳</label>
              <Input type="date" value={formData.contractEndDate} onChange={(e) => setFormData({...formData, contractEndDate: e.target.value})} />
            </div>
          </div>

           <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-[12px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 block">Tiền đặt cọc (VNĐ)</label>
              <Input 
                 type="text" 
                 placeholder="1,500,000" 
                 value={formatNum(formData.depositAmount)} 
                 onChange={(e) => setFormData({...formData, depositAmount: parseNum(e.target.value)})} 
                 helperText={numberToVietnameseText(formData.depositAmount)}
              />
            </div>
            <div>
               <label className="text-[12px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 block">
                  Cư dân (Thực tế)
               </label>
               <Input 
                 type="number" 
                 placeholder="VD: 1, 2, 3..." 
                 value={formData.membersCount} 
                 onChange={(e) => setFormData({...formData, membersCount: Number(e.target.value)})} 
               />
            </div>
          </div>

          <div className="border border-slate-200 rounded-xl p-4 bg-slate-50">
             <label className="text-[12px] font-bold uppercase tracking-wider text-slate-800 mb-2 block">
                Đăng ký dịch vụ
             </label>
             <div className="space-y-3">
                {availableServices.map((srv, idx) => {
                   const isChecked = selectedServices.some(s => s.name === srv.name);
                   const selectedData = selectedServices.find(s => s.name === srv.name);
                   return (
                      <div key={idx} className="flex items-center gap-3">
                         <input 
                           type="checkbox" 
                           className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500"
                           checked={isChecked}
                           onChange={(e) => {
                             if(e.target.checked) {
                               setSelectedServices([...selectedServices, { name: srv.name, price: srv.defaultPrice, quantity: 1}]);
                             } else {
                               setSelectedServices(selectedServices.filter(s => s.name !== srv.name));
                             }
                           }}
                         />
                         <div className="flex-1">
                            <p className="text-[13px] font-bold text-slate-700">{srv.name}</p>
                            <p className="text-[11px] text-slate-500">{formatNum(srv.defaultPrice)}đ / {srv.unit}</p>
                         </div>
                         {isChecked && (
                            <div className="w-24">
                               <Input 
                                 type="number" 
                                 min="1"
                                 value={selectedData?.quantity || 1}
                                 onChange={(e) => {
                                    const qty = Number(e.target.value);
                                    setSelectedServices(selectedServices.map(s => s.name === srv.name ? { ...s, quantity: qty } : s));
                                 }}
                               />
                            </div>
                         )}
                      </div>
                   )
                })}
                {availableServices.length === 0 && <p className="text-[12px] text-slate-500 italic">Chưa có dịch vụ nào trong cấu hình.</p>}
             </div>
          </div>
        </div>
      </Dialog>

      {/* Dialog Cấp Tài Khoản */}
      <Dialog 
        open={isAccountDialogOpen} 
        onClose={() => setIsAccountDialogOpen(false)} 
        title="Quản lý Tài khoản Đăng nhập"
        description={`Kiểm soát quyền truy cập App của khách thuê`}
        size="lg"
        footer={
           <Button variant="ghost" onClick={() => setIsAccountDialogOpen(false)}>Đóng</Button>
        }
      >
        <div className="space-y-6">
           <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
              <h3 className="text-[13px] font-bold text-slate-800 mb-3 border-b border-slate-200 pb-2">Danh sách tài khoản phòng này</h3>
              {loadingUsers ? <p className="text-sm text-slate-400">Đang tải...</p> : roomUsers.length === 0 ? <p className="text-sm text-slate-500 italic">Chưa có tài khoản nào được cấp.</p> : (
                 <div className="space-y-2 max-h-[200px] overflow-y-auto">
                    {roomUsers.map(user => (
                       <div key={user._id} className="flex items-center justify-between bg-white p-3 rounded-lg border border-slate-200">
                          <div>
                             <p className="text-[13px] font-bold text-slate-800">{user.email}</p>
                             <p className="text-[11px] text-slate-500">{user.fullName} - {user.phoneNumber}</p>
                          </div>
                          <div className="flex gap-2">
                             <Button variant="secondary" className="h-7 text-[11px] px-2 shadow-none border-blue-100 bg-blue-50 text-blue-600 hover:bg-blue-100" onClick={() => resetUserPassword(user._id)}>
                                Reset MK
                             </Button>
                             <Button variant="secondary" className={`h-7 text-[11px] px-2 shadow-none border ${user.isActive ? 'bg-amber-50 text-amber-600 border-amber-100 hover:bg-amber-100' : 'bg-emerald-50 text-emerald-600 border-emerald-100 hover:bg-emerald-100'}`} onClick={() => toggleUserStatus(user._id, user.isActive)}>
                                {user.isActive ? <Lock className="w-3.5 h-3.5 mr-1" /> : <Unlock className="w-3.5 h-3.5 mr-1" />}
                                {user.isActive ? "Khóa lại" : "Mở khóa"}
                             </Button>
                          </div>
                       </div>
                    ))}
                 </div>
              )}
           </div>

           <div>
              <h3 className="text-[13px] font-bold text-slate-800 mb-3">Tạo thêm tài khoản mới</h3>
              <div className="grid grid-cols-2 gap-4 mb-3">
                 <div>
                    <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 block">Tên Đăng Nhập (Email)</label>
                    <Input placeholder="VD: user@stayhub.vn" value={accountFormData.email} onChange={(e) => setAccountFormData({...accountFormData, email: e.target.value})} />
                 </div>
                 <div>
                    <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 block">Mật khẩu</label>
                    <Input type="text" placeholder="VD: 123456" value={accountFormData.password} onChange={(e) => setAccountFormData({...accountFormData, password: e.target.value})} />
                 </div>
                 <div>
                    <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 block">Họ và tên khách</label>
                    <Input placeholder="VD: Nguyễn Văn A" value={accountFormData.fullName} onChange={(e) => setAccountFormData({...accountFormData, fullName: e.target.value})} />
                 </div>
                 <div>
                    <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 block">Điện thoại</label>
                    <Input placeholder="Số ĐT khớp hợp đồng" value={accountFormData.phoneNumber} onChange={(e) => setAccountFormData({...accountFormData, phoneNumber: e.target.value})} />
                 </div>
              </div>
              <Button variant="primary" className="w-full text-[13px] h-10" onClick={handleCreateAccount}>
                 <Plus className="w-4 h-4 mr-1" /> Tạo Tài Khoản
              </Button>
           </div>
        </div>
      </Dialog>
    </div>
  );
}
