import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import { Tenant } from '@/models/Tenant';
import { Room } from '@/models/Room';

// Lấy danh sách tất cả người thuê (kèm thông tin Phòng)
export async function GET(request: Request) {
  await dbConnect();
  try {
    // Populate để lấy được `name` của Room
    const tenants = await Tenant.find({})
      .populate('roomId', 'name status type basePrice')
      .sort({ createdAt: -1 });

    return NextResponse.json({ success: true, data: tenants });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 400 }
    );
  }
}

// Thêm một người thuê mới
export async function POST(request: Request) {
  await dbConnect();
  try {
    const body = await request.json();

    // Kiểm tra xem phòng có tồn tại không
    const room = await Room.findById(body.roomId);
    if (!room) {
      return NextResponse.json(
        { success: false, error: 'Không tìm thấy phòng được chọn' },
        { status: 404 }
      );
    }

    // Kiểm tra xem phòng có đang trống hay không (tránh trường hợp 2 người cùng thuê 1 phòng)
    if (room.status === 'Đang ở') {
      return NextResponse.json(
        { success: false, error: 'Phòng này đang có người ở' },
        { status: 400 }
      );
    }

    const {
      fullName,
      phoneNumber,
      identityCard,
      roomId,
      hometown,
      contractStartDate,
      contractEndDate,
      depositAmount,
      membersCount,
      subscribedServices,
    } = body;

    // Tạo người thuê mới
    const newTenant = await Tenant.create({
      fullName,
      phoneNumber,
      identityCard,
      roomId,
      hometown,
      contractStartDate,
      contractEndDate,
      depositAmount,
      membersCount,
      subscribedServices: subscribedServices || [],
      isActive: true,
    });

    // Cập nhật trạng thái phòng sang "Đang ở"
    room.status = 'Đang ở';
    await room.save();

    return NextResponse.json({ success: true, data: newTenant }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 400 }
    );
  }
}
