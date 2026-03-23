import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IUser extends Document {
  fullName: string;
  email: string;
  passwordHash: string;
  phoneNumber: string;
  role: 'LANDLORD' | 'TENANT';
  roomId?: string; // Liên kết trực tiếp với phòng để hỗ trợ nhiều tài khoản / phòng
  isActive: boolean; // Trạng thái hoạt động
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema: Schema = new Schema(
  {
    fullName: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    passwordHash: {
      type: String,
      required: true,
    },
    phoneNumber: {
      type: String,
      required: true,
      unique: true,
    },
    role: {
      type: String,
      enum: ['LANDLORD', 'TENANT'],
      default: 'TENANT',
    },
    roomId: {
      type: Schema.Types.ObjectId,
      ref: 'Room',
    },
    isActive: {
      type: Boolean,
      default: true,
    }
  },
  { timestamps: true }
);

export const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>('User', UserSchema);
