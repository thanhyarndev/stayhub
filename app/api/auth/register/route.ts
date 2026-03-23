import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import { User } from '@/models/User';
import bcrypt from 'bcryptjs';

export async function POST(request: Request) {
  await dbConnect();
  try {
    const { fullName, email, password, phoneNumber, role } = await request.json();

    if (!fullName || !email || !password || !phoneNumber) {
      return NextResponse.json({ success: false, error: 'Vui lòng điền đủ thông tin!' }, { status: 400 });
    }

    // Check existing
    const existing = await User.findOne({ $or: [{ email }, { phoneNumber }] });
    if (existing) {
      return NextResponse.json(
        { success: false, error: 'Email hoặc Số điện thoại đã được đăng ký!' },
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
      role: role || 'TENANT' 
    });

    return NextResponse.json({ success: true, message: 'Đăng ký thành công!' });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
