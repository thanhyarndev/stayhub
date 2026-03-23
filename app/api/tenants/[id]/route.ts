import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import { Tenant } from '@/models/Tenant';
import { Room } from '@/models/Room';

// Xem chi tiết một hợp đồng thuê
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  await dbConnect();
  try {
    const { id } = await params;
    const tenant = await Tenant.findById(id).populate('roomId', 'name status type basePrice');
    
    if (!tenant) {
      return NextResponse.json(
        { success: false, error: 'Không tìm thấy thông tin người thuê' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({ success: true, data: tenant });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 400 }
    );
  }
}

// Cập nhật thông tin hợp đồng (Gia hạn, đổi tên, v.v)
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  await dbConnect();
  try {
    const { id } = await params;
    const body = await request.json();
    
    const tenant = await Tenant.findById(id);
    if (!tenant) {
      return NextResponse.json(
        { success: false, error: 'Không tìm thấy dữ liệu người thuê' },
        { status: 404 }
      );
    }

    // Nếu có đổi roomId sang phòng khác, ta phải cập nhật trạng thái phòng cũ thành "Trống" và phòng mới thành "Đang ở"
    if (body.roomId && body.roomId !== tenant.roomId.toString()) {
      const oldRoom = await Room.findById(tenant.roomId);
      const newRoom = await Room.findById(body.roomId);

      if (!newRoom) {
        return NextResponse.json(
          { success: false, error: 'Phòng chuyển đến không tồn tại' },
          { status: 404 }
        );
      }
      
      if (newRoom.status === 'Đang ở') {
        return NextResponse.json(
          { success: false, error: 'Phòng chuyển đến đang có người ở' },
          { status: 400 }
        );
      }

      if (oldRoom) {
        oldRoom.status = 'Trống';
        await oldRoom.save();
      }
      newRoom.status = 'Đang ở';
      await newRoom.save();
    }

    const updatedTenant = await Tenant.findByIdAndUpdate(id, body, {
      new: true,
      runValidators: true,
    }).populate('roomId', 'name');

    return NextResponse.json({ success: true, data: updatedTenant });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 400 }
    );
  }
}

// Kết thúc hợp đồng hoặc xóa người thuê
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  await dbConnect();
  try {
    const { id } = await params;
    
    const tenant = await Tenant.findById(id);
    if (!tenant) {
      return NextResponse.json(
        { success: false, error: 'Không tìm thấy người thuê để trả phòng' },
        { status: 404 }
      );
    }

    // Tìm và cập nhật trạng thái phòng thành "Trống"
    const room = await Room.findById(tenant.roomId);
    if (room) {
      room.status = 'Trống';
      await room.save();
    }

    // Xóa record người thuê (Hoặc bạn có thể dùng isActive = false để lưu trữ lịch sử)
    await Tenant.findByIdAndDelete(id);
    
    return NextResponse.json({ success: true, message: 'Đã trả phòng thành công' });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 400 }
    );
  }
}
