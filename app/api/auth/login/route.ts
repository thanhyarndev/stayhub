import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import { User } from '@/models/User';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-stayhub-key-2026';

export async function POST(request: Request) {
  await dbConnect();
  try {
    const { email, password } = await request.json();
    const user = await User.findOne({ email });

    if (!user) {
      return NextResponse.json({ success: false, error: 'Email hoặc mật khẩu không đúng' }, { status: 401 });
    }

    if (user.isActive === false) {
      return NextResponse.json({ success: false, error: 'Tài khoản của bạn đã bị khóa. Vui lòng liên hệ Admin!' }, { status: 403 });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return NextResponse.json({ success: false, error: 'Email hoặc mật khẩu không đúng' }, { status: 401 });
    }

    const payload = {
      userId: user._id,
      role: user.role,
      phoneNumber: user.phoneNumber,
      fullName: user.fullName
    };

    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });

    const response = NextResponse.json({ success: true, user: payload });
    response.cookies.set('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 7 * 24 * 60 * 60, // 7 days
      path: '/'
    });

    return response;
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
