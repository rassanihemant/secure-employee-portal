import express from "express";
import rateLimit from "express-rate-limit";
import jwt from "jsonwebtoken";
import Employee from "../models/Employee.js";
import Otp from "../models/Otp.js";
import Company from "../models/Company.js";
import { generateOTP, maskEmail, maskPhone } from "../utils/otp.js";
import { sendOTPEmail } from "../utils/email.js";

const router = express.Router();

// Send OTP: 1 per 60 seconds per employee
const otpSendLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 1,
  keyGenerator: (req) => `otp_send_${req.body.employeeId || req.ip}`,
  message: { error: "Please wait 60 seconds before requesting another OTP." },
});

const otpVerifyLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { error: "Too many verification attempts." },
});

router.get("/employee-info/:companySlug/:employeeId", async (req, res) => {
  try {
    const { companySlug, employeeId } = req.params;

    const company = await Company.findOne({
      slug: companySlug,
      isActive: true,
    });
    if (!company) return res.status(404).json({ error: "Company not found" });

    const employee = await Employee.findOne({
      employeeId,
      company: company._id,
      isActive: true,
    });
    if (!employee) return res.status(404).json({ error: "Employee not found" });

    res.json({
      employeeId: employee.employeeId,
      name: `${employee.firstName} ${employee.lastName[0]}.`,
      maskedEmail: maskEmail(employee.email),
      maskedPhone: maskPhone(employee.phone),
      company: {
        name: company.name,
        slug: company.slug,
        logo: company.logo,
        themeColor: company.themeColor,
      },
    });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/send", otpSendLimiter, async (req, res) => {
  try {
    const { employeeId, companySlug, channel } = req.body;

    if (!employeeId || !companySlug || !channel) {
      return res
        .status(400)
        .json({ error: "employeeId, companySlug, and channel are required" });
    }

    if (!["email", "phone"].includes(channel)) {
      return res.status(400).json({ error: "Channel must be email or phone" });
    }

    const company = await Company.findOne({
      slug: companySlug,
      isActive: true,
    });
    if (!company) return res.status(404).json({ error: "Company not found" });

    const employee = await Employee.findOne({
      employeeId,
      company: company._id,
      isActive: true,
    });
    if (!employee) return res.status(404).json({ error: "Employee not found" });

    await Otp.deleteMany({ employeeId, isUsed: false });

    const otp = generateOTP();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

    await Otp.create({ employeeId, otp, channel, expiresAt });

    let sent = false;
    let error = null;

    if (channel === "email") {
      try {
        await sendOTPEmail(
          employee.email,
          otp,
          employee.firstName,
          company.name,
        );
        sent = true;
      } catch (err) {
        error = "Failed to send email. Please check email configuration.";

        if (process.env.NODE_ENV === "development") {
          console.log(`DEV OTP for ${employeeId}: ${otp}`);
          sent = true;
          error = null;
        }
      }
    } else {
      console.log(`SMS OTP for ${employeeId}: ${otp}`);
      sent = true;
    }

    if (!sent) {
      return res.status(500).json({ error: error || "Failed to send OTP" });
    }

    res.json({
      message: `OTP sent via ${channel}`,
      channel,
      expiresIn: 300,
    });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// POST /api/otp/verify
router.post("/verify", otpVerifyLimiter, async (req, res) => {
  try {
    const { employeeId, companySlug, otp } = req.body;

    if (!employeeId || !companySlug || !otp) {
      return res.status(400).json({ error: "All fields required" });
    }

    const otpRecord = await Otp.findOne({
      employeeId,
      isUsed: false,
      expiresAt: { $gt: new Date() },
    }).sort({ createdAt: -1 });

    if (!otpRecord) {
      return res
        .status(400)
        .json({ error: "OTP expired or not found. Request a new one." });
    }

    // Increment attempts
    otpRecord.attempts += 1;

    if (otpRecord.attempts > 5) {
      otpRecord.isUsed = true;
      await otpRecord.save();
      return res
        .status(400)
        .json({ error: "Maximum attempts exceeded. Request a new OTP." });
    }

    if (otpRecord.otp !== otp) {
      await otpRecord.save();
      const remaining = 5 - otpRecord.attempts;
      return res.status(400).json({
        error: `Invalid OTP. ${remaining} attempt(s) remaining.`,
      });
    }

    otpRecord.isUsed = true;
    await otpRecord.save();

    await Otp.deleteOne({ _id: otpRecord._id });

    const company = await Company.findOne({ slug: companySlug });
    const employee = await Employee.findOne({
      employeeId,
      company: company._id,
    }).populate("company", "name slug logo themeColor address phone");

    if (!employee) {
      return res.status(404).json({ error: "Employee not found" });
    }

    const verifyToken = jwt.sign(
      { employeeId: employee.employeeId, companySlug, purpose: "card-view" },
      process.env.JWT_SECRET,
      { expiresIn: "2h" },
    );

    res.json({
      message: "OTP verified successfully",
      employee,
      verifyToken,
    });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/resume/:companySlug/:employeeId", async (req, res) => {
  try {
    const { companySlug, employeeId } = req.params;
    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;

    if (!token) return res.status(401).json({ error: "No token provided" });

    let payload;
    try {
      payload = jwt.verify(token, process.env.JWT_SECRET);
    } catch (e) {
      return res.status(401).json({ error: "Token expired or invalid" });
    }

    if (
      payload.purpose !== "card-view" ||
      payload.employeeId !== employeeId ||
      payload.companySlug !== companySlug
    ) {
      return res.status(403).json({ error: "Token mismatch" });
    }

    const company = await Company.findOne({ slug: companySlug });
    if (!company) return res.status(404).json({ error: "Company not found" });

    const employee = await Employee.findOne({
      employeeId,
      company: company._id,
    }).populate("company", "name slug logo themeColor address phone");

    if (!employee) return res.status(404).json({ error: "Employee not found" });

    res.json({ employee });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
