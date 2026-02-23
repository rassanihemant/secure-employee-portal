import express from "express";
import Company from "../models/Company.js";
import Employee from "../models/Employee.js";
import { sendCardEmail } from "../utils/email.js";

const router = express.Router();

// GET /api/card/:companySlug/:employeeId
router.get("/:companySlug/:employeeId", async (req, res) => {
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
      firstName: employee.firstName,
      lastName: employee.lastName,
      jobTitle: employee.jobTitle,
      department: employee.department,
      bloodGroup: employee.bloodGroup,
      profilePicture: employee.profilePicture,
      joiningDate: employee.joiningDate,
      qrCode: employee.qrCode,
      company: {
        name: company.name,
        slug: company.slug,
        logo: company.logo,
        themeColor: company.themeColor,
        accentColor: company.accentColor,
      },
    });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// POST /api/card/:companySlug/:employeeId/send-email
router.post("/:companySlug/:employeeId/send-email", async (req, res) => {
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

    // Pass full card data so the email can render the actual visual card
    await sendCardEmail({
      to: employee.email,
      firstName: employee.firstName,
      lastName: employee.lastName,
      employeeId: employee.employeeId,
      jobTitle: employee.jobTitle,
      department: employee.department,
      bloodGroup: employee.bloodGroup,
      profilePicture: employee.profilePicture,
      joiningDate: employee.joiningDate,
      cnic: employee.cnic,
      qrCode: employee.qrCode,
      company: {
        name: company.name,
        logo: company.logo,
        themeColor: company.themeColor,
        accentColor: company.accentColor,
        slug: company.slug,
      },
    });

    res.json({ message: `Card sent to ${employee.email}` });
  } catch (err) {
    console.error("Send email error:", err.message);
    res
      .status(500)
      .json({ error: "Failed to send email. Check email configuration." });
  }
});

export default router;
