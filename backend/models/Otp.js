import mongoose from "mongoose";

const otpSchema = new mongoose.Schema(
  {
    employeeId: { type: String, required: true },
    otp: { type: String, required: true },
    channel: { type: String, enum: ["email", "phone"], required: true },
    attempts: { type: Number, default: 0 },
    isUsed: { type: Boolean, default: false },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true },
);

otpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export default mongoose.model("Otp", otpSchema);
