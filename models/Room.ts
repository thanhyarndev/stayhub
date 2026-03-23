import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IRoom extends Document {
  name: string; // e.g., "101", "201"
  status: 'Trống' | 'Đang ở' | 'Đang sửa chữa';
  amenities: string[]; // ['Có gác', 'Khu bếp', 'Máy lạnh'...] thay cho type cũ
  basePrice: number; // Tiền phòng gốc
  baseCapacity: number; // Số người tiêu chuẩn theo hợp đồng (VD: 1 người)
  surchargePerPerson: number; // Phụ thu mỗi phòng nếu thêm 1 người (VD: 200,000 VND)
  createdAt: Date;
  updatedAt: Date;
}

const RoomSchema: Schema = new Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
    },
    status: {
      type: String,
      enum: ['Trống', 'Đang ở', 'Đang sửa chữa'],
      default: 'Trống',
    },
    amenities: {
      type: [String],
      default: [],
    },
    basePrice: {
      type: Number,
      required: true,
      min: 0,
    },
    baseCapacity: {
      type: Number,
      default: 1, // Mặc định tính giá cho 1 người
    },
    surchargePerPerson: {
      type: Number,
      default: 0, // Mặc định không phụ thu
    },
  },
  { timestamps: true }
);

export const Room: Model<IRoom> =
  mongoose.models.Room || mongoose.model<IRoom>('Room', RoomSchema);
