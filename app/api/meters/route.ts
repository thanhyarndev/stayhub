import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import { MeterReading } from '@/models/MeterReading';
import { Room } from '@/models/Room';

// Lấy danh sách chỉ số điện, nước 
// Có thể lọc theo roomId hoặc tháng (month) thông qua query URL như: ?roomId=abc&month=2024-05
export async function GET(request: Request) {
  await dbConnect();
  try {
    const { searchParams } = new URL(request.url);
    const roomId = searchParams.get('roomId');
    const month = searchParams.get('month');

    // Xây dựng câu truy vấn dựa vào query params
    const query: any = {};
    if (roomId) query.roomId = roomId;
    if (month) query.month = month;

    const readings = await MeterReading.find(query)
      .populate('roomId', 'name status') // Lấy tên phòng
      .sort({ month: -1, createdAt: -1 });

    return NextResponse.json({ success: true, data: readings });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 400 }
    );
  }
}

// Thêm mới chỉ số điện/nước cho 1 phòng trong tháng
export async function POST(request: Request) {
  await dbConnect();
  try {
    const body = await request.json();
    const { roomId, month } = body;

    // Kiểm tra phòng có tồn tại không
    const room = await Room.findById(roomId);
    if (!room) {
      return NextResponse.json(
        { success: false, error: 'Phòng không tồn tại' },
        { status: 404 }
      );
    }

    // Kiểm tra xem tháng này phòng này đã có chỉ số điện nước chưa (tránh nhập trùng)
    const existingReading = await MeterReading.findOne({ roomId, month });
    if (existingReading) {
      return NextResponse.json(
        { success: false, error: `Chỉ số điện/nước tháng ${month} của phòng này đã được nhập.` },
        { status: 400 }
      );
    }

    // Kiểm tra chỉ số mới không được nhỏ hơn chỉ số cũ
    if (body.electricityNew < body.electricityOld || body.waterNew < body.waterOld) {
      return NextResponse.json(
        { success: false, error: 'Chỉ số mới không được nhỏ hơn chỉ số cũ' },
        { status: 400 }
      );
    }

    const reading = await MeterReading.create(body);
    
    // Nạp lại thông tin phòng trả về cho frontend nếu cần
    await reading.populate('roomId', 'name');

    return NextResponse.json({ success: true, data: reading }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 400 }
    );
  }
}
