import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import { Invoice } from '@/models/Invoice';

// Xem chi tiết một hóa đơn
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  await dbConnect();
  try {
    const { id } = await params;
    const invoice = await Invoice.findById(id).populate('roomId', 'name');
    
    if (!invoice) {
      return NextResponse.json(
        { success: false, error: 'Không tìm thấy hóa đơn' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({ success: true, data: invoice });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 400 }
    );
  }
}

// Cập nhật hóa đơn (Thường là đổi trạng thái 'Đã thanh toán', hoặc cập nhật phụ phí)
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  await dbConnect();
  try {
    const { id } = await params;
    const body = await request.json();

    const existingInvoice = await Invoice.findById(id);
    if (!existingInvoice) {
      return NextResponse.json(
        { success: false, error: 'Không tìm thấy hóa đơn để cập nhật' },
        { status: 404 }
      );
    }

    // Nếu người dùng cập nhật lại "phụ phí" hoặc "tiền điện", "tiền nước", ta phải tính lại Total
    // Nhưng thường người ta chỉ cập nhật `status`
    let updatedTotalAmount = existingInvoice.totalAmount;
    
    if (
      body.roomFee !== undefined || 
      body.electricityFee !== undefined || 
      body.waterFee !== undefined || 
      body.otherServicesFee !== undefined
    ) {
      const roomFee = body.roomFee ?? existingInvoice.roomFee;
      const electricityFee = body.electricityFee ?? existingInvoice.electricityFee;
      const waterFee = body.waterFee ?? existingInvoice.waterFee;
      const otherServicesFee = body.otherServicesFee ?? existingInvoice.otherServicesFee;
      
      updatedTotalAmount = Number(roomFee) + Number(electricityFee) + Number(waterFee) + Number(otherServicesFee);
      body.totalAmount = updatedTotalAmount;
    }

    const updatedInvoice = await Invoice.findByIdAndUpdate(id, body, {
      new: true,
      runValidators: true,
    }).populate('roomId', 'name');

    return NextResponse.json({ success: true, data: updatedInvoice });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 400 }
    );
  }
}

// Xóa hóa đơn (Khỏi hệ thống)
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  await dbConnect();
  try {
    const { id } = await params;
    
    const deletedInvoice = await Invoice.findByIdAndDelete(id);
    
    if (!deletedInvoice) {
      return NextResponse.json(
        { success: false, error: 'Không tìm thấy hóa đơn này' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({ success: true, message: 'Đã xóa hóa đơn' });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 400 }
    );
  }
}
