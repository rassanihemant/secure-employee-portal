import mongoose from "mongoose";

const dependentSchema = new mongoose.Schema({
  name: String,
  relation: String,
  dob: Date,
  cnic: String,
});

const employeeSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    employeeId: { type: String, required: true, unique: true },
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
      required: true,
    },
    department: { type: String, required: true },
    jobTitle: { type: String, required: true },
    bloodGroup: {
      type: String,
      enum: ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-", ""],
      default: "",
    },
    cnic: { type: String, default: "" },
    dob: { type: Date },
    cnicIssueDate: { type: Date },
    cnicExpiryDate: { type: Date },
    joiningDate: { type: Date, default: Date.now },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    bio: { type: String, default: "" },
    profilePicture: { type: String, default: "" },
    emergencyContact: {
      name: { type: String, default: "" },
      phone: { type: String, default: "" },
      relation: { type: String, default: "" },
    },
    dependents: [dependentSchema],
    isActive: { type: Boolean, default: true },
    qrCode: { type: String, default: "" },
  },
  { timestamps: true },
);

employeeSchema.virtual("fullName").get(function () {
  return `${this.firstName} ${this.lastName}`;
});

employeeSchema.set("toJSON", { virtuals: true });

export default mongoose.model("Employee", employeeSchema);
