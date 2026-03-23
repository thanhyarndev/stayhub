"use client";

import { useEffect, useState } from "react";
import { Wrench, CheckCircle2, Clock, AlertTriangle, MessageSquarePlus, GripVertical } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { DragDropContext, Droppable, Draggable, DropResult } from "@hello-pangea/dnd";

interface Issue {
  _id: string;
  title: string;
  description: string;
  severity: "Thấp" | "Trung bình" | "Khẩn cấp";
  status: "Mới" | "Đang xử lý" | "Đã giải quyết";
  landlordNote?: string;
  roomId?: { name: string };
  tenantId?: { fullName: string; phoneNumber: string };
  createdAt: string;
}

export default function IssuesPage() {
  const [issues, setIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Dialog State
  const [selectedIssue, setSelectedIssue] = useState<Issue | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editNote, setEditNote] = useState("");
  const [editStatus, setEditStatus] = useState<"Mới" | "Đang xử lý" | "Đã giải quyết">("Mới");

  const [saving, setSaving] = useState(false);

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

  const openDialog = (issue: Issue) => {
    setSelectedIssue(issue);
    setEditStatus(issue.status);
    setEditNote(issue.landlordNote || "");
    setIsDialogOpen(true);
  };

  const handleUpdate = async () => {
    if (!selectedIssue) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/issues/${selectedIssue._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: editStatus,
          landlordNote: editNote
        })
      });
      const data = await res.json();
      if (data.success) {
        setIsDialogOpen(false);
        fetchIssues(); // Refresh list
      } else {
        alert(data.error);
      }
    } catch (e) {
      console.error(e);
      alert("Đã xảy ra lỗi khi cập nhật!");
    }
    setSaving(false);
  };

  const handleDelete = async () => {
    if (!selectedIssue) return;
    if (!confirm("Bạn có chắc chắn muốn xóa vĩnh viễn sự cố này khỏi hệ thống?")) return;
    
    setSaving(true);
    try {
      const res = await fetch(`/api/issues/${selectedIssue._id}`, {
        method: "DELETE"
      });
      const data = await res.json();
      if (data.success) {
        setIsDialogOpen(false);
        fetchIssues();
      } else {
        alert(data.error);
      }
    } catch (e) {
      console.error(e);
      alert("Xảy ra lỗi khi xóa!");
    }
    setSaving(false);
  };

  const getSeverityStyle = (severity: string) => {
    if (severity === "Khẩn cấp") return "bg-red-100 text-red-700 border-red-200";
    if (severity === "Trung bình") return "bg-amber-100 text-amber-700 border-amber-200";
    return "bg-slate-100 text-slate-700 border-slate-200";
  };

  const formatDate = (dateString: string) => {
    const d = new Date(dateString);
    return d.toLocaleString("vi-VN", { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  };

  const onDragEnd = async (result: DropResult) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;

    const issueId = draggableId;
    const newStatus = destination.droppableId as Issue["status"];
    const oldStatus = source.droppableId;

    if (newStatus !== oldStatus) {
      // Optimistic Update
      setIssues(prev => 
        prev.map(i => i._id === issueId ? { ...i, status: newStatus } : i)
      );

      try {
        await fetch(`/api/issues/${issueId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: newStatus })
        });
      } catch (e) {
        console.error(e);
        fetchIssues(); // revert
      }
    }
  };

  // Các cột Kanban
  const cols = [
    { key: "Mới", title: "Mới tạo", icon: AlertTriangle, color: "text-amber-500", bg: "bg-slate-50" },
    { key: "Đang xử lý", title: "Đang xử lý", icon: Clock, color: "text-blue-500", bg: "bg-blue-50/30" },
    { key: "Đã giải quyết", title: "Đã hoàn tất", icon: CheckCircle2, color: "text-emerald-500", bg: "bg-emerald-50/30" }
  ];

  return (
    <div className="space-y-6 max-w-[1400px]">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-indigo-100 text-indigo-600 rounded-xl flex items-center justify-center">
          <Wrench className="w-5 h-5" />
        </div>
        <div>
           <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Yêu cầu & Sự cố</h1>
           <p className="text-sm text-slate-500">Quản lý các phản ánh bảo trì từ khách thuê</p>
        </div>
      </div>

      {loading ? (
        <div className="text-center p-12 text-slate-400">Đang tải biểu bảng...</div>
      ) : (
        <DragDropContext onDragEnd={onDragEnd}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {cols.map(col => {
              const colIssues = issues.filter(i => i.status === col.key);
              return (
                <div key={col.key} className={`rounded-3xl border border-slate-200 shadow-sm p-4 ${col.bg} flex flex-col min-h-[600px] h-full`}>
                  <div className="flex items-center justify-between mb-4 px-2">
                     <div className="flex items-center gap-2">
                        <col.icon className={`w-5 h-5 ${col.color}`} />
                        <h2 className="font-bold text-slate-800">{col.title}</h2>
                     </div>
                     <span className="bg-white text-slate-600 font-bold text-xs px-2.5 py-1 rounded-lg border border-slate-200 shadow-sm">
                        {colIssues.length}
                     </span>
                  </div>

                  <Droppable droppableId={col.key}>
                    {(provided, snapshot) => (
                      <div 
                        className={`flex-1 space-y-4 overflow-y-auto pr-1 pb-4 rounded-xl transition-colors ${snapshot.isDraggingOver ? 'bg-indigo-50/50' : ''}`}
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                      >
                        {colIssues.map((issue, index) => (
                          <Draggable key={issue._id} draggableId={issue._id} index={index}>
                            {(provided, snapshot) => (
                              <div 
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                {...provided.dragHandleProps}
                                className={`bg-white p-4 rounded-2xl border ${snapshot.isDragging ? 'border-indigo-400 shadow-xl scale-[1.02]' : 'border-slate-100 shadow-sm'} hover:shadow-md hover:border-indigo-100 transition-all group`}
                                style={{ ...provided.draggableProps.style }}
                              >
                                <div className="flex justify-between items-start mb-2">
                                   <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${getSeverityStyle(issue.severity)}`}>
                                      {issue.severity}
                                   </span>
                                   <div className="flex items-center gap-2">
                                      <span className="text-[11px] text-slate-400 font-medium">{formatDate(issue.createdAt)}</span>
                                      <div className="text-slate-300 hover:text-indigo-500 p-1">
                                         <GripVertical className="w-4 h-4" />
                                      </div>
                                   </div>
                                </div>
                                <h3 
                                  className="font-bold text-slate-800 text-[14px] mb-1 group-hover:text-indigo-600 transition-colors line-clamp-2 cursor-pointer"
                                  onClick={() => openDialog(issue)}
                                >
                                   {issue.title}
                                </h3>
                                <p className="text-[12px] text-slate-500 line-clamp-2 mb-3 leading-relaxed">
                                   {issue.description}
                                </p>
                                
                                <div className="border-t border-slate-100 pt-3 flex items-center justify-between text-[12px]">
                                   <span className="font-bold text-slate-700 bg-slate-50 px-2 py-1 rounded-md">Phòng {issue.roomId?.name || "?"}</span>
                                   <span className="text-slate-500 font-medium truncate max-w-[120px]">{issue.tenantId?.fullName || "Khách ẩn"}</span>
                                </div>
                              </div>
                            )}
                          </Draggable>
                        ))}
                        {provided.placeholder}
                        
                        {colIssues.length === 0 && (
                          <div className="h-24 border-2 border-dashed border-slate-200 rounded-2xl flex items-center justify-center text-[12px] text-slate-400 font-medium my-2">
                            Kéo thả sự cố vào đây
                          </div>
                        )}
                      </div>
                    )}
                  </Droppable>
                </div>
              )
            })}
          </div>
        </DragDropContext>
      )}

      <Dialog 
        open={isDialogOpen} 
        onClose={() => setIsDialogOpen(false)} 
        title={`Chi tiết sự cố - ${selectedIssue?.roomId?.name ? 'Phòng ' + selectedIssue.roomId.name : 'Phòng ?'}`}
        size="lg"
        footer={
           <div className="flex justify-between w-full">
             <Button variant="ghost" disabled={saving} onClick={handleDelete} className="bg-red-50 text-red-600 hover:bg-red-100 hover:text-red-700 font-bold border-red-200">
                Lưu trữ / Xóa
             </Button>
             <div className="flex gap-2">
               <Button variant="ghost" onClick={() => setIsDialogOpen(false)}>Đóng</Button>
               <Button variant="primary" onClick={handleUpdate} loading={saving}>Lưu Tiến Độ</Button>
             </div>
           </div>
        }
      >
        {selectedIssue && (
          <div className="space-y-6">
             <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div className="flex gap-2 items-center mb-2">
                   <h3 className="text-lg font-bold text-slate-800">{selectedIssue.title}</h3>
                   <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${getSeverityStyle(selectedIssue.severity)}`}>
                      {selectedIssue.severity}
                   </span>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">{selectedIssue.description}</p>
                <div className="mt-4 pt-3 border-t border-slate-200 flex justify-between text-[12px] text-slate-500 font-medium">
                   <span>Người báo: <b>{selectedIssue.tenantId?.fullName}</b> ({selectedIssue.tenantId?.phoneNumber})</span>
                   <span>Gửi lúc: {formatDate(selectedIssue.createdAt)}</span>
                </div>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
               <div>
                 <label className="text-[12px] font-bold uppercase tracking-wider text-slate-500 mb-2 block">
                   Cập nhật Trạng thái
                 </label>
                 <select 
                   className="w-full h-11 px-3 text-[14px] font-medium bg-white ring-1 ring-slate-200 rounded-[6px]"
                   value={editStatus}
                   onChange={(e) => setEditStatus(e.target.value as any)}
                 >
                   <option value="Mới" className="text-amber-600">🔴 Mới tạo (Chờ xử lý)</option>
                   <option value="Đang xử lý" className="text-blue-600">🔵 Đang xử lý (Đã tiếp nhận)</option>
                   <option value="Đã giải quyết" className="text-emerald-600">🟢 Đã giải quyết (Hoàn tất)</option>
                 </select>
               </div>
             </div>

             <div>
                <label className="text-[12px] font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
                   <MessageSquarePlus className="w-4 h-4 text-indigo-500" />
                   Ghi chú / Phản hồi của Chủ trọ
                </label>
                <textarea 
                  className="w-full p-3 text-[14px] bg-indigo-50/50 border border-indigo-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/30 placeholder-indigo-300 min-h-[100px]"
                  placeholder="Gõ phản hồi của bạn để khách xem. VD: Chiều mai 3h chú đưa thợ qua sửa nhé."
                  value={editNote}
                  onChange={(e) => setEditNote(e.target.value)}
                />
             </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}
