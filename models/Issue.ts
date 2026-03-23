import mongoose, { Schema, Document, Model } from "mongoose";

export interface IIssue extends Document {
  roomId: mongoose.Types.ObjectId;
  tenantId: mongoose.Types.ObjectId;
  title: string;
  description: string;
  severity: "Thấp" | "Trung bình" | "Khẩn cấp";
  status: "Mới" | "Đang xử lý" | "Đã giải quyết";
  landlordNote?: string;
  createdAt: Date;
  updatedAt: Date;
}

const IssueSchema: Schema<IIssue> = new Schema(
  {
    roomId: {
      type: Schema.Types.ObjectId,
      ref: "Room",
      required: true,
    },
    tenantId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    severity: {
      type: String,
      enum: ["Thấp", "Trung bình", "Khẩn cấp"],
      default: "Trung bình",
    },
    status: {
      type: String,
      enum: ["Mới", "Đang xử lý", "Đã giải quyết"],
      default: "Mới",
    },
    landlordNote: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

export const Issue =
  (mongoose.models.Issue as Model<IIssue>) ||
  mongoose.model<IIssue>("Issue", IssueSchema);
