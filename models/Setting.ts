import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ISetting extends Document {
  singletonId: string;
  electricityPrice: number;
  waterPrice: number;
  amenities: string[];
  extraServices: { name: string, defaultPrice: number, unit: string }[];
  createdAt: Date;
  updatedAt: Date;
}

const SettingSchema: Schema = new Schema(
  {
    singletonId: {
      type: String,
      default: 'default',
      unique: true,
    },
    electricityPrice: {
      type: Number,
      default: 3500,
    },
    waterPrice: {
      type: Number,
      default: 20000,
    },
    amenities: {
      type: [String],
      default: [
        "Có gác",
        "Khu bếp",
        "Cửa sổ thông gió",
        "Vòi sen",
        "Ban công",
        "Máy lạnh",
        "Tủ lạnh",
        "Máy giặt"
      ],
    },
    extraServices: {
      type: [
        {
          name: String,
          defaultPrice: Number,
          unit: String,
        }
      ],
      default: [
        { name: "Rác sinh hoạt", defaultPrice: 30000, unit: "Phòng" },
        { name: "Internet Wifi", defaultPrice: 50000, unit: "Phòng" },
        { name: "Gửi xe máy", defaultPrice: 100000, unit: "Chiếc" },
      ]
    }
  },
  { timestamps: true }
);

export const Setting: Model<ISetting> =
  mongoose.models.Setting || mongoose.model<ISetting>('Setting', SettingSchema);
