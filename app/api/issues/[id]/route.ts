import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import { Issue } from "@/models/Issue";
import { getUser } from "@/lib/auth-server";

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  await dbConnect();
  try {
    const user = await getUser();
    if (!user || user.role !== "LANDLORD") {
      return NextResponse.json({ success: false, error: "Tài khoản không đủ quyền" }, { status: 403 });
    }

    const resolvedParams = await params;
    const { id } = resolvedParams;
    const body = await request.json();

    const issue = await Issue.findById(id);
    if (!issue) {
      return NextResponse.json({ success: false, error: "Không tìm thấy báo cáo" }, { status: 404 });
    }

    if (body.status) issue.status = body.status;
    if (body.landlordNote !== undefined) issue.landlordNote = body.landlordNote;

    await issue.save();
    return NextResponse.json({ success: true, message: "Cập nhật thành công", data: issue });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  await dbConnect();
  try {
    const user = await getUser();
    if (!user || user.role !== "LANDLORD") {
      return NextResponse.json({ success: false, error: "Tài khoản không đủ quyền" }, { status: 403 });
    }

    const { id } = await params;
    await Issue.findByIdAndDelete(id);

    return NextResponse.json({ success: true, message: "Đã xóa sự cố" });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
