import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import { Room } from '@/models/Room';

// Lấy thông tin chi tiết một phòng
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  await dbConnect();
  try {
    const { id } = await params;
    const room = await Room.findById(id);
    
    if (!room) {
      return NextResponse.json(
        { success: false, error: 'Không tìm thấy phòng' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({ success: true, data: room });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 400 }
    );
  }
}

// Cập nhật thông tin phòng (đổi trạng thái, loại phòng, giá...)
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  await dbConnect();
  try {
    const { id } = await params;
    const body = await request.json();
    
    // Kiểm tra tên phòng nếu có thay đổi có bị trùng không
    if (body.name) {
      const existingRoom = await Room.findOne({ _id: { $ne: id }, name: body.name });
      if (existingRoom) {
        return NextResponse.json(
          { success: false, error: 'Tên phòng đã tồn tại' },
          { status: 400 }
        );
      }
    }

    const updatedRoom = await Room.findByIdAndUpdate(id, body, {
      new: true,
      runValidators: true,
    });

    if (!updatedRoom) {
      return NextResponse.json(
        { success: false, error: 'Không tìm thấy phòng để cập nhật' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: updatedRoom });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 400 }
    );
  }
}

// Xóa phòng
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  await dbConnect();
  try {
    const { id } = await params;
    
    // Lưu ý: Trong hệ thống thực tế nên kiểm tra xem phòng có đang có người thuê hay không trước khi xóa
    // Tạm thời ở Task này chỉ làm tính năng xóa phòng cơ bản.
    
    const deletedRoom = await Room.findByIdAndDelete(id);
    
    if (!deletedRoom) {
      return NextResponse.json(
        { success: false, error: 'Không tìm thấy phòng để xóa' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({ success: true, data: {} });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 400 }
    );
  }
}
