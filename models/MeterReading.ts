import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface IMeterReading extends Document {
  roomId: Types.ObjectId;
  month: string; // Lữu trữ dạng "YYYY-MM"
  electricityOld: number;
  electricityNew: number;
  waterOld: number;
  waterNew: number;
  createdAt: Date;
  updatedAt: Date;
}

const MeterReadingSchema: Schema = new Schema(
  {
    roomId: {
      type: Schema.Types.ObjectId,
      ref: 'Room',
      required: true,
    },
    month: {
      type: String,
      required: true,
    },
    electricityOld: {
      type: Number,
      required: true,
      min: 0,
    },
    electricityNew: {
      type: Number,
      required: true,
      min: 0,
    },
    waterOld: {
      type: Number,
      required: true,
      min: 0,
    },
    waterNew: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { timestamps: true }
);

export const MeterReading: Model<IMeterReading> =
  mongoose.models.MeterReading ||
  mongoose.model<IMeterReading>('MeterReading', MeterReadingSchema);
