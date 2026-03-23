import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import { Issue } from "@/models/Issue";
import { User } from "@/models/User";
import { getUser } from "@/lib/auth-server";

// GET issues
export async function GET(request: Request) {
  await dbConnect();
  try {
    const userToken = await getUser();
    if (!userToken) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

    const user = await User.findById(userToken.userId);
    if (!user) return NextResponse.json({ success: false, error: "Tài khoản không tồn tại" }, { status: 404 });

    let query: any = {};
    if (user.role === "TENANT") {
      if (!user.roomId) return NextResponse.json({ success: true, data: [] });
      query.roomId = user.roomId;
    }

    const issues = await Issue.find(query)
      .populate("roomId", "name")
      .populate("tenantId", "fullName phoneNumber")
      .sort({ createdAt: -1 });

    return NextResponse.json({ success: true, data: issues });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// CREATE issue (Tenant)
export async function POST(request: Request) {
  await dbConnect();
  try {
    const userToken = await getUser();
    if (!userToken || userToken.role !== "TENANT") {
      return NextResponse.json({ success: false, error: "Only tenants can create issues" }, { status: 403 });
    }

    const user = await User.findById(userToken.userId);
    if (!user) return NextResponse.json({ success: false, error: "Tài khoản không tồn tại" }, { status: 404 });

    const body = await request.json();
    const { title, description, severity } = body;

    if (!user.roomId) {
      return NextResponse.json({ success: false, error: "Tài khoản chưa được gán vào phòng nào" }, { status: 400 });
    }

    const newIssue = await Issue.create({
      roomId: user.roomId,
      tenantId: user._id,
      title,
      description,
      severity: severity || "Trung bình",
      status: "Mới"
    });

    return NextResponse.json({ success: true, data: newIssue });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
