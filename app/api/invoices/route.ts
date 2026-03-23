import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import { Invoice } from '@/models/Invoice';
import { Room } from '@/models/Room';
import { MeterReading } from '@/models/MeterReading';
import { Tenant } from '@/models/Tenant';
import { Setting } from '@/models/Setting';

const DEFAULT_ELECTRICITY_PRICE = 3500; // VNĐ / kWh
const DEFAULT_WATER_PRICE = 20000;      // VNĐ / m3

// Lấy danh sách hóa đơn
// Hỗ trợ ?roomId=... & ?month=... & ?status=...
export async function GET(request: Request) {
  await dbConnect();
  try {
    const { searchParams } = new URL(request.url);
    const roomId = searchParams.get('roomId');
    const month = searchParams.get('month');
    const status = searchParams.get('status');

    const query: any = {};
    if (roomId) query.roomId = roomId;
    if (month) query.month = month;
    if (status) query.status = status;

    const invoices = await Invoice.find(query)
      .populate('roomId', 'name')
      .sort({ month: -1, createdAt: -1 });

    return NextResponse.json({ success: true, data: invoices });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 400 }
    );
  }
}

// Tạo hóa đơn mới cho một phòng theo tháng
export async function POST(request: Request) {
  await dbConnect();
  try {
    const body = await request.json();
    const { 
      roomId, 
      month, 
      otherServicesFee = 0
    } = body;

    let settings = await Setting.findOne({ singletonId: 'default' });
    const electricityPrice = settings?.electricityPrice || DEFAULT_ELECTRICITY_PRICE;
    const waterPrice = settings?.waterPrice || DEFAULT_WATER_PRICE;

    // 1. Kiểm tra phòng
    const room = await Room.findById(roomId);
    if (!room) {
      return NextResponse.json({ success: false, error: 'Phòng không tồn tại' }, { status: 404 });
    }

    // 2. Kiểm tra hóa đơn đã được tạo trong tháng này chưa
    const existingInvoice = await Invoice.findOne({ roomId, month });
    if (existingInvoice) {
      return NextResponse.json(
        { success: false, error: `Hóa đơn tháng ${month} của phòng này đã được tạo rồi` },
        { status: 400 }
      );
    }

    // 3. Lấy chỉ số điện nước tháng này của phòng (Cực kỳ quan trọng)
    const meterReading = await MeterReading.findOne({ roomId, month });
    if (!meterReading) {
      return NextResponse.json(
        { success: false, error: `Phòng chưa chốt chỉ số điện/nước tháng ${month}. Vui lòng nhập chỉ số trước.` },
        { status: 400 }
      );
    }

    // Tính toán tiền phòng và phụ phí dịch vụ từ khách thuê
    let roomFee = room.basePrice;
    let servicesTotal = 0;
    let serviceDetails: any[] = [];
    const activeTenant = await Tenant.findOne({ roomId, isActive: true });
    
    if (activeTenant) {
      if (activeTenant.membersCount > room.baseCapacity) {
        const extraPeople = activeTenant.membersCount - room.baseCapacity;
        const surcharge = extraPeople * room.surchargePerPerson;
        roomFee += surcharge;
      }
      if (activeTenant.subscribedServices && activeTenant.subscribedServices.length > 0) {
        serviceDetails = activeTenant.subscribedServices;
        servicesTotal = activeTenant.subscribedServices.reduce((sum: number, s: any) => sum + (s.price * (s.quantity || 1)), 0);
      }
    }
    
    // Khối lượng tiêu thụ điện & nước
    const electricityUsage = meterReading.electricityNew - meterReading.electricityOld;
    const waterUsage = meterReading.waterNew - meterReading.waterOld;

    const electricityFee = electricityUsage * electricityPrice;
    const waterFee = waterUsage * waterPrice;
    
    const finalOtherServicesFee = servicesTotal; // This represents total from fixed subscribed services
    const finalSurchargeAmount = Number(body.surchargeAmount || 0);
    const surchargeNote = body.surchargeNote || '';
    
    const totalAmount = roomFee + electricityFee + waterFee + finalOtherServicesFee + finalSurchargeAmount;

    const invoiceData = {
      roomId,
      month,
      roomFee,
      electricityUsage,
      electricityFee,
      waterUsage,
      waterFee,
      serviceDetails,
      otherServicesFee: finalOtherServicesFee,
      surchargeAmount: finalSurchargeAmount,
      surchargeNote,
      totalAmount,
      status: 'Chưa thanh toán'
    };

    if (body.preview) {
      return NextResponse.json({ success: true, data: invoiceData }, { status: 200 });
    }

    // 5. Lưu hóa đơn xuống database
    const newInvoice = await Invoice.create(invoiceData);

    await newInvoice.populate('roomId', 'name');

    return NextResponse.json({ success: true, data: newInvoice }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 400 }
    );
  }
}
