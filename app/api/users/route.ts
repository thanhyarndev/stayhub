import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import { User } from '@/models/User';
import bcrypt from 'bcryptjs';

export async function GET(request: Request) {
  await dbConnect();
  try {
    const { searchParams } = new URL(request.url);
    const roomId = searchParams.get('roomId');
    
    if (!roomId) {
      return NextResponse.json({ success: false, error: 'Thiếu roomId' }, { status: 400 });
    }

    const users = await User.find({ roomId, role: 'TENANT' }).select('-passwordHash').sort({ createdAt: -1 });
    return NextResponse.json({ success: true, data: users });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  await dbConnect();
  try {
    const { fullName, email, password, phoneNumber, roomId } = await request.json();

    if (!fullName || !email || !password || !phoneNumber || !roomId) {
      return NextResponse.json({ success: false, error: 'Thiếu trường thông tin bắt buộc!' }, { status: 400 });
    }

    const existing = await User.findOne({ $or: [{ email }, { phoneNumber }] });
    if (existing) {
      return NextResponse.json(
        { success: false, error: 'Email hoặc Số điện thoại đã được đăng ký cho tài khoản khác!' },
        { status: 400 }
      );
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const newUser = await User.create({
      fullName,
      email,
      phoneNumber,
      passwordHash,
      role: 'TENANT',
      roomId,
      isActive: true,
    });

    return NextResponse.json({ success: true, message: 'Đăng ký tài khoản thành công!' });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
