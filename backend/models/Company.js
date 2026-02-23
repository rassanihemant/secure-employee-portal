import mongoose from "mongoose";

const companySchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    logo: { type: String, default: "" },
    themeColor: { type: String, default: "#1a56db" },
    departments: [{ type: String }],
    address: { type: String, default: "" },
    website: { type: String, default: "" },
    phone: { type: String, default: "" },
    email: { type: String, default: "" },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export default mongoose.model("Company", companySchema);
