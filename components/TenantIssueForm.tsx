"use client";

import { useState, useEffect } from "react";
import { AlertCircle, Plus, Wrench, Send, Lock, MessageSquarePlus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Input } from "@/components/ui/Input";

export function TenantIssueForm() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [issues, setIssues] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // Form
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [severity, setSeverity] = useState("Trung bình");
  const [submitting, setSubmitting] = useState(false);

  const fetchIssues = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/issues");
      const data = await res.json();
      if (data.success) {
        setIssues(data.data);
      }
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  useEffect(() => {
    fetchIssues();
  }, []);

  const handleSubmit = async () => {
    if (!title || !description) return alert("Vui lòng nhập đủ thông tin!");
    setSubmitting(true);
    try {
      const res = await fetch("/api/issues", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description, severity })
      });
      const data = await res.json();
      if (data.success) {
        alert("Đã gửi báo cáo thành công!");
        setTitle("");
        setDescription("");
        setSeverity("Trung bình");
        setIsDialogOpen(false);
        fetchIssues();
      } else {
        alert(data.error);
      }
    } catch (e) {
      console.error(e);
      alert("Lỗi khi gửi báo cáo");
    }
    setSubmitting(false);
  };

  const getSeverityStyle = (s: string) => {
    if (s === "Khẩn cấp") return "text-red-600 bg-red-50 border-red-200";
    if (s === "Trung bình") return "text-amber-600 bg-amber-50 border-amber-200";
    return "text-slate-600 bg-slate-50 border-slate-200";
  };

  const getStatusBadge = (s: string) => {
    switch (s) {
      case "Mới": return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-700">Mới tạo</span>;
      case "Đang xử lý": return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-700">Đang xử lý</span>;
      case "Đã giải quyết": return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-700">Hoàn tất</span>;
      default: return null;
    }
  };

  return (
    <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex flex-col h-full">
       <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <Wrench className="w-6 h-6 text-indigo-500" /> Phản ánh sự cố
          </h2>
          <Button variant="secondary" className="h-9 px-3 text-indigo-600 bg-indigo-50 border-indigo-100 hover:bg-indigo-100 shadow-none" onClick={() => setIsDialogOpen(true)}>
             <Plus className="w-4 h-4 mr-1" /> Gửi
         </Button>
       </div>

       <div className="flex-1 space-y-3 overflow-y-auto max-h-[300px] pr-1">
         {loading ? (
           <p className="text-center text-sm text-slate-400 py-4">Đang tải...</p>
         ) : issues.length === 0 ? (
           <div className="flex flex-col items-center justify-center text-center py-6">
             <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center mb-3">
               <AlertCircle className="w-6 h-6 text-slate-300" />
             </div>
             <p className="text-sm text-slate-500">Chưa có sự cố nào được ghi nhận.</p>
           </div>
         ) : (
           issues.map(issue => (
             <div key={issue._id} className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                <div className="flex justify-between items-start mb-1">
                   <h3 className="font-bold text-[13px] text-slate-800 line-clamp-1">{issue.title}</h3>
                   {getStatusBadge(issue.status)}
                </div>
                <div className="flex gap-2 items-center mb-2">
                   <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase border ${getSeverityStyle(issue.severity)}`}>
                      {issue.severity}
                   </span>
                   <span className="text-[10px] text-slate-400">
                      {new Date(issue.createdAt).toLocaleDateString("vi-VN")}
                   </span>
                </div>
                {issue.landlordNote && (
                   <div className="mt-2 bg-indigo-50/50 p-2 rounded-lg border border-indigo-100 text-[11px] text-indigo-800">
                      <span className="font-bold flex items-center gap-1 mb-1"><MessageSquarePlus className="w-3 h-3" /> Chủ trọ trả lời:</span>
                      {issue.landlordNote}
                   </div>
                )}
             </div>
           ))
         )}
       </div>

       {/* Form Dialog */}
       <Dialog 
          open={isDialogOpen} 
          onClose={() => setIsDialogOpen(false)} 
          title="Tạo yêu cầu báo hỏng / sự cố"
          description="Báo cáo chi tiết sự cố phòng của bạn để chủ trọ cử người qua giải quyết."
          footer={
             <>
               <Button variant="ghost" onClick={() => setIsDialogOpen(false)}>Hủy</Button>
               <Button variant="primary" onClick={handleSubmit} loading={submitting}>Gửi Sự Cố</Button>
             </>
          }
       >
         <div className="space-y-4">
            <div>
               <label className="text-[12px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 block">Tiêu đề sự cố</label>
               <Input placeholder="VD: Mất nước, hỏng tủ lạnh, bóng đèn cháy..." value={title} onChange={e => setTitle(e.target.value)} autoFocus />
            </div>
            <div>
               <label className="text-[12px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 block">Chi tiết tình trạng</label>
               <textarea 
                  className="w-full p-3 text-[14px] bg-white ring-1 ring-slate-200 rounded-[12px] focus:outline-none focus:ring-2 focus:ring-primary/30 min-h-[100px]"
                  placeholder="Mô tả cụ thể (Ví dụ: Ống nước rỉ ở khu vực bếp 2 ngày nay...)"
                  value={description}
                  onChange={e => setDescription(e.target.value)}
               />
            </div>
            <div>
               <label className="text-[12px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 block">Độ ưu tiên (Khẩn cấp?)</label>
               <select 
                   className="w-full h-11 px-3 text-[14px] font-medium bg-white ring-1 ring-slate-200 rounded-[6px]"
                   value={severity}
                   onChange={e => setSeverity(e.target.value)}
               >
                   <option value="Thấp">Không gấp (Sửa lúc nào cũng được)</option>
                   <option value="Trung bình">Bình thường</option>
                   <option value="Khẩn cấp">Khẩn cấp (Cần xử lý ngay!)</option>
               </select>
            </div>
         </div>
       </Dialog>
    </div>
  );
}
