import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface IInvoice extends Document {
  roomId: Types.ObjectId;
  month: string; // "YYYY-MM"
  roomFee: number;
  electricityUsage: number;
  electricityFee: number;
  waterUsage: number;
  waterFee: number;
  serviceDetails: { name: string, price: number, quantity: number }[];
  otherServicesFee: number;
  surchargeAmount: number;
  surchargeNote: string;
  totalAmount: number;
  status: 'Đã thanh toán' | 'Chưa thanh toán';
  createdAt: Date;
  updatedAt: Date;
}

const InvoiceSchema: Schema = new Schema(
  {
    roomId: {
      type: Schema.Types.ObjectId,
      ref: 'Room',
      required: true,
    },
    month: {
      type: String, // e.g., "2024-05"
      required: true,
    },
    roomFee: {
      type: Number,
      required: true,
      min: 0,
    },
    electricityUsage: {
      type: Number,
      default: 0,
    },
    electricityFee: {
      type: Number,
      required: true,
      min: 0,
    },
    waterUsage: {
      type: Number,
      default: 0,
    },
    waterFee: {
      type: Number,
      required: true,
      min: 0,
    },
    serviceDetails: {
      type: [
        {
          name: String,
          price: Number,
          quantity: Number
        }
      ],
      default: []
    },
    otherServicesFee: {
      type: Number,
      default: 0,
    },
    surchargeAmount: {
      type: Number,
      default: 0,
    },
    surchargeNote: {
      type: String,
      default: '',
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      enum: ['Đã thanh toán', 'Chưa thanh toán'],
      default: 'Chưa thanh toán',
    },
  },
  { timestamps: true }
);

export const Invoice: Model<IInvoice> =
  mongoose.models.Invoice || mongoose.model<IInvoice>('Invoice', InvoiceSchema);
