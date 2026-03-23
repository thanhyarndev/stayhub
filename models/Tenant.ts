import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface ITenant extends Document {
  roomId: Types.ObjectId;
  fullName: string;
  identityCard: string; // CCCD/CMND
  phoneNumber: string;
  hometown: string;
  membersCount: number; // Số lượng người ở thực tế
  contractStartDate: Date;
  contractEndDate: Date;
  depositAmount: number;
  isActive: boolean;
  subscribedServices: { name: string, price: number, quantity: number }[];
  createdAt: Date;
  updatedAt: Date;
}

const TenantSchema: Schema = new Schema(
  {
    roomId: {
      type: Schema.Types.ObjectId,
      ref: 'Room',
      required: true,
    },
    fullName: {
      type: String,
      required: true,
    },
    identityCard: {
      type: String,
      required: true,
    },
    phoneNumber: {
      type: String,
      required: true,
    },
    hometown: {
      type: String,
      required: true,
    },
    membersCount: { // Khách khai báo có bao nhiêu người ở tại thời điểm cho thuê
      type: Number,
      default: 1,
      min: 1,
    },
    contractStartDate: {
      type: Date,
      required: true,
    },
    contractEndDate: {
      type: Date,
      required: true,
    },
    depositAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    isActive: {
      type: Boolean,
      default: true, // Only true if they are currently renting
    },
    subscribedServices: {
      type: [
        {
          name: String,
          price: Number,
          quantity: Number
        }
      ],
      default: []
    },
  },
  { timestamps: true }
);

export const Tenant: Model<ITenant> =
  mongoose.models.Tenant || mongoose.model<ITenant>('Tenant', TenantSchema);
