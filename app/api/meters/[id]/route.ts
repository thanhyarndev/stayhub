import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import { MeterReading } from '@/models/MeterReading';

// Xem chi tiết chỉ số
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  await dbConnect();
  try {
    const { id } = await params;
    const reading = await MeterReading.findById(id).populate('roomId', 'name status type basePrice');
    
    if (!reading) {
      return NextResponse.json(
        { success: false, error: 'Không tìm thấy dữ liệu chỉ số' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({ success: true, data: reading });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 400 }
    );
  }
}

// Cập nhật chỉ số điện/nước của một tháng
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  await dbConnect();
  try {
    const { id } = await params;
    const body = await request.json();

    // Lấy thông tin record hiện tại
    const existingReading = await MeterReading.findById(id);
    if (!existingReading) {
      return NextResponse.json(
        { success: false, error: 'Không tìm thấy dữ liệu để cập nhật' },
        { status: 404 }
      );
    }

    // Kiểm tra xem user có đổi roomId và đổi tháng không, sẽ làm trùng lặp bản ghi
    if ((body.roomId || body.month) && 
        (body.roomId !== existingReading.roomId.toString() || body.month !== existingReading.month)) {
      
      const checkDupe = await MeterReading.findOne({
        _id: { $ne: id },
        roomId: body.roomId || existingReading.roomId,
        month: body.month || existingReading.month
      });
      
      if (checkDupe) {
        return NextResponse.json(
          { success: false, error: `Phòng và tháng mới bạn chọn đã có dữ liệu rồi.` },
          { status: 400 }
        );
      }
    }

    // Logic kiểm đếm logic
    const oldElec = body.electricityOld ?? existingReading.electricityOld;
    const newElec = body.electricityNew ?? existingReading.electricityNew;
    const oldWater = body.waterOld ?? existingReading.waterOld;
    const newWater = body.waterNew ?? existingReading.waterNew;
    
    if (newElec < oldElec || newWater < oldWater) {
      return NextResponse.json(
        { success: false, error: 'Chỉ số mới không được nhỏ hơn chỉ số cũ' },
        { status: 400 }
      );
    }

    const updatedReading = await MeterReading.findByIdAndUpdate(id, body, {
      new: true,
      runValidators: true,
    }).populate('roomId', 'name');

    return NextResponse.json({ success: true, data: updatedReading });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 400 }
    );
  }
}

// Xóa chỉ số của một tháng 
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  await dbConnect();
  try {
    const { id } = await params;
    
    const deletedReading = await MeterReading.findByIdAndDelete(id);
    
    if (!deletedReading) {
      return NextResponse.json(
        { success: false, error: 'Biên bản ghi chỉ số này đã không còn tồn tại' },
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
