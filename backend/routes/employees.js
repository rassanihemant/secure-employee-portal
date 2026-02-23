import express from "express";
import QRCode from "qrcode";
import Employee from "../models/Employee.js";
import User from "../models/User.js";
import {
  authenticate,
  requireAdmin,
  companyIsolation,
} from "../middleware/auth.js";

const router = express.Router();

router.use(authenticate, companyIsolation);

// GET /api/employees
router.get("/", requireAdmin, async (req, res) => {
  try {
    const { department, search, page = 1, limit = 20 } = req.query;
    const query = { company: req.companyId, isActive: true };

    if (department) query.department = department;
    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: "i" } },
        { lastName: { $regex: search, $options: "i" } },
        { employeeId: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    const total = await Employee.countDocuments(query);
    const employees = await Employee.find(query)
      .populate("company", "name slug logo themeColor")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.json({
      employees,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
    });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// GET /api/employees/profile
router.get("/profile", async (req, res) => {
  try {
    if (req.user.role === "admin") {
      return res.status(400).json({ error: "Admins use the dashboard" });
    }
    const employee = await Employee.findById(req.user.employeeRef).populate(
      "company",
      "name slug logo themeColor departments",
    );
    if (!employee) return res.status(404).json({ error: "Profile not found" });
    res.json({ employee });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/:id", requireAdmin, async (req, res) => {
  try {
    const employee = await Employee.findOne({
      _id: req.params.id,
      company: req.companyId,
    }).populate("company", "name slug logo themeColor");

    if (!employee) return res.status(404).json({ error: "Employee not found" });
    res.json({ employee });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/", requireAdmin, async (req, res) => {
  try {
    const { username, password, ...employeeData } = req.body;

    if (
      !employeeData.firstName ||
      !employeeData.lastName ||
      !employeeData.email ||
      !employeeData.phone
    ) {
      return res
        .status(400)
        .json({ error: "firstName, lastName, email, phone are required" });
    }

    if (!employeeData.employeeId) {
      const company = await (
        await import("../models/Company.js")
      ).default.findById(req.companyId);
      const count = await Employee.countDocuments({ company: req.companyId });
      employeeData.employeeId = `${company.slug.toUpperCase()}-EMP-${String(count + 1).padStart(3, "0")}`;
    }

    employeeData.company = req.companyId;

    const employee = await Employee.create(employeeData);

    const cardUrl = `${process.env.FRONTEND_URL}/verify/${employee.company.slug || req.user.company.slug}/${employee.employeeId}`;
    const qrCode = await QRCode.toDataURL(cardUrl, {
      errorCorrectionLevel: "H",
      margin: 2,
      color: { dark: "#1a1a2e", light: "#ffffff" },
    });
    employee.qrCode = qrCode;
    await employee.save();

    if (username && password) {
      await User.create({
        username,
        password,
        role: "employee",
        company: req.companyId,
        employeeRef: employee._id,
      });
    }

    res
      .status(201)
      .json({ employee, message: "Employee created successfully" });
  } catch (err) {
    if (err.code === 11000) {
      return res
        .status(400)
        .json({ error: "Employee ID or username already exists" });
    }
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/employees/:id
router.put("/:id", requireAdmin, async (req, res) => {
  try {
    const { username, password, ...updateData } = req.body;
    const employee = await Employee.findOneAndUpdate(
      { _id: req.params.id, company: req.companyId },
      updateData,
      { new: true, runValidators: true },
    );
    if (!employee) return res.status(404).json({ error: "Employee not found" });

    // Update QR code if needed
    if (!employee.qrCode) {
      const company = employee.company;
      const cardUrl = `${process.env.FRONTEND_URL}/verify/${req.user.company.slug}/${employee.employeeId}`;
      employee.qrCode = await QRCode.toDataURL(cardUrl, {
        errorCorrectionLevel: "H",
      });
      await employee.save();
    }

    res.json({ employee, message: "Employee updated successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/employees/profile
router.patch("/profile", async (req, res) => {
  try {
    if (req.user.role === "admin") {
      return res.status(403).json({ error: "Use admin endpoint" });
    }

    // Only allow specific fields
    const allowedFields = [
      "phone",
      "email",
      "bio",
      "profilePicture",
      "emergencyContact",
    ];
    const updateData = {};
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) updateData[field] = req.body[field];
    });

    const employee = await Employee.findByIdAndUpdate(
      req.user.employeeRef,
      updateData,
      { new: true },
    );
    res.json({ employee, message: "Profile updated successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/employees/:id
router.delete("/:id", requireAdmin, async (req, res) => {
  try {
    const employee = await Employee.findOneAndUpdate(
      { _id: req.params.id, company: req.companyId },
      { isActive: false },
      { new: true },
    );
    if (!employee) return res.status(404).json({ error: "Employee not found" });
    res.json({ message: "Employee deactivated successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
