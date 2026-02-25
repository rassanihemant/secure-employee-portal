import "./config/database.js";
import Company from "./models/Company.js";
import User from "./models/User.js";
import Employee from "./models/Employee.js";
import QRCode from "qrcode";
import dotenv from "dotenv";
dotenv.config();

console.log("🌱 Seeding database...\n");

let lse = Company.findOne({ slug: "lse" });
if (!lse) {
  lse = Company.create({
    name: "Lahore Stock Exchange",
    slug: "lse",
    logo: "",
    themeColor: "#0f4c81",
    accentColor: "#d4af37",
    departments: ["Finance", "Operations", "Compliance", "IT", "HR"],
    address: "19 Khayaban-e-Aiwan-e-Iqbal, Lahore",
    website: "https://lse.com.pk",
    phone: "+92-42-111-000-111",
    email: "info@lse.com.pk",
    isActive: true,
  });
  console.log("Company created:", lse.name, "| slug:", lse.slug);
} else {
  console.log("Company already exists:", lse.name);
}

const existingAdmin = User.findOne({ username: "lse.admin" });
if (!existingAdmin) {
  await User.create({
    username: "lse-admin",
    password: "lse@123",
    role: "admin",
    company: lse.id,
    isActive: true,
  });
} else {
  console.log("LSE admin user already exists");
}

const existingEmp = Employee.findOne({ employeeId: "LSE-EMP-001" });
if (!existingEmp) {
  const emp = await Employee.create({
    firstName: "Ayesha",
    lastName: "Khan",
    employeeId: "LSE-EMP-001",
    company: lse.id,
    department: "Finance",
    jobTitle: "Senior Analyst",
    bloodGroup: "A+",
    email: "ayesha.khan@lse.com.pk",
    phone: "+92-300-2222222",
    joiningDate: new Date().toISOString(),
    isActive: true,
  });

  const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";
  const cardUrl = `${frontendUrl}/verify/${lse.slug}/${emp.employeeId}`;
  const qrCode = await QRCode.toDataURL(cardUrl, {
    errorCorrectionLevel: "H",
    margin: 2,
    color: { dark: "#0f4c81", light: "#ffffff" },
  });
  emp.qrCode = qrCode;
  Employee.save(emp);

  console.log("\nSample LSE employee created");
  console.log("   Name: Ayesha Khan");
  console.log("   ID:   LSE-EMP-001");
} else {
  console.log("Sample LSE employee already exists");
}

console.log("LSE admin     →  username: lse-admin   password: lse@123");
