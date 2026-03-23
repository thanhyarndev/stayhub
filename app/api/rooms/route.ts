import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import { Room } from '@/models/Room';

// Lấy danh sách tất cả các phòng
export async function GET() {
  await dbConnect();
  try {
    const rooms = await Room.find({}).sort({ createdAt: -1 });
    return NextResponse.json({ success: true, data: rooms });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 400 }
    );
  }
}

// Thêm mới một phòng
export async function POST(request: Request) {
  await dbConnect();
  try {
    const body = await request.json();
    
    // Kiểm tra xem phòng đã tồn tại chưa (tên phòng phải duy nhất)
    const existingRoom = await Room.findOne({ name: body.name });
    if (existingRoom) {
      return NextResponse.json(
        { success: false, error: 'Tên phòng đã tồn tại' },
        { status: 400 }
      );
    }

    const newRoom = await Room.create(body);
    return NextResponse.json({ success: true, data: newRoom }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 400 }
    );
  }
}
