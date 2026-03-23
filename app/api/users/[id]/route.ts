import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import { User } from '@/models/User';
import bcrypt from 'bcryptjs';

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  await dbConnect();
  try {
    const { id } = await params;
    const body = await request.json();
    
    const user = await User.findById(id);
    if (!user) {
      return NextResponse.json({ success: false, error: 'Không tìm thấy tài khoản' }, { status: 404 });
    }

    if (body.hasOwnProperty('isActive')) {
      user.isActive = body.isActive;
    }

    if (body.password) {
       const salt = await bcrypt.genSalt(10);
       user.passwordHash = await bcrypt.hash(body.password, salt);
    }

    await user.save();
    return NextResponse.json({ success: true, message: 'Cập nhật thành công', data: { isActive: user.isActive } });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
