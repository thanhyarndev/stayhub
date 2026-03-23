import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import { Setting } from '@/models/Setting';

export async function GET() {
  await dbConnect();
  try {
    let setting = await Setting.findOne({ singletonId: 'default' });
    if (!setting) {
      setting = await Setting.create({ singletonId: 'default' });
    }
    return NextResponse.json({ success: true, data: setting });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}

export async function PUT(request: Request) {
  await dbConnect();
  try {
    const body = await request.json();
    
    let setting = await Setting.findOne({ singletonId: 'default' });
    if (!setting) {
      setting = await Setting.create({ singletonId: 'default', ...body });
    } else {
      setting.electricityPrice = body.electricityPrice ?? setting.electricityPrice;
      setting.waterPrice = body.waterPrice ?? setting.waterPrice;
      setting.amenities = body.amenities ?? setting.amenities;
      setting.extraServices = body.extraServices ?? setting.extraServices;
      await setting.save();
    }

    return NextResponse.json({ success: true, data: setting });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}
