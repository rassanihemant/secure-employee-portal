import express from "express";
import QRCode from "qrcode";
import db from "../config/database.js";
import Employee from "../models/Employee.js";
import User from "../models/User.js";
import Company from "../models/Company.js";
import {
  authenticate,
  requireAdmin,
  companyIsolation,
} from "../middleware/auth.js";

const router = express.Router();
router.use(authenticate, companyIsolation);

// ─── GET all employees (admin) ────────────────────────────────────────────────
router.get("/", requireAdmin, (req, res) => {
  try {
    const { department, search, page = 1, limit = 20, status } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Build where object matching Employee.find() signature
    const where = { company: req.companyId };

    // Status filter: "active" | "inactive" | "all" (or missing = all)
    if (status === "active") where.isActive = true;
    else if (status === "inactive") where.isActive = false;
    // "all" or missing → no isActive filter, returns everyone

    if (department) where.department = department;

    if (search) {
      where.$or = [
        { firstName: { $regex: search } },
        { lastName: { $regex: search } },
        { employeeId: { $regex: search } },
        { email: { $regex: search } },
      ];
    }

    // Get all matching rows first for accurate total count
    const allMatching = Employee.find(where);
    const total = allMatching.length;

    // Then get the paginated slice
    const employees = Employee.find(where, {
      skip,
      limit: parseInt(limit),
    });

    res.json({
      employees,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// ─── GET employee's own profile ───────────────────────────────────────────────
router.get("/profile", (req, res) => {
  try {
    if (req.user.role === "admin") {
      return res.status(400).json({ error: "Admins use the dashboard" });
    }
    const employee = Employee.findById(req.user.employeeRef);
    if (!employee) return res.status(404).json({ error: "Profile not found" });
    res.json({ employee });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// ─── PERMANENT DELETE ─────────────────────────────────────────────────────────
// ⚠️ Must be defined BEFORE /:id or Express will treat "permanent" as an id param
router.delete("/:id/permanent", requireAdmin, (req, res) => {
  try {
    // Verify employee belongs to this company
    const employee = Employee.findOne({
      _id: req.params.id,
      company: req.companyId,
    });
    if (!employee) return res.status(404).json({ error: "Employee not found" });

    // Delete linked user account first (foreign key cascade may cover this,
    // but being explicit is safer)
    db.prepare(`DELETE FROM users WHERE employee_ref = ?`).run(employee.id);

    // Hard delete the employee row
    Employee.delete(employee.id);

    res.json({ message: "Employee permanently deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// ─── GET single employee by ID (admin) ───────────────────────────────────────
router.get("/:id", requireAdmin, (req, res) => {
  try {
    const employee = Employee.findOne({
      _id: req.params.id,
      company: req.companyId,
    });
    if (!employee) return res.status(404).json({ error: "Employee not found" });
    res.json({ employee });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// ─── CREATE employee (admin) ──────────────────────────────────────────────────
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

    // Auto-generate employeeId if not provided
    if (!employeeData.employeeId) {
      const company = Company.findById(req.companyId);
      const count = Employee.countDocuments({ company: req.companyId });
      employeeData.employeeId = `${company.slug.toUpperCase()}-EMP-${String(count + 1).padStart(3, "0")}`;
    }

    employeeData.company = req.companyId;
    employeeData.isActive = true;

    const employee = await Employee.create(employeeData);

    // Generate QR code
    const company = Company.findById(req.companyId);
    const cardUrl = `${process.env.FRONTEND_URL}/verify/${company.slug}/${employee.employeeId}`;
    const qrCode = await QRCode.toDataURL(cardUrl, {
      errorCorrectionLevel: "H",
      margin: 2,
      color: { dark: "#1a1a2e", light: "#ffffff" },
    });

    employee.qrCode = qrCode;
    const saved = Employee.save(employee);

    // Optionally create a login account
    let userCreated = false;
    if (username && password) {
      const comp = Company.findById(req.companyId);
      if (comp?.allowEmployeeLogin !== false) {
        await User.create({
          username,
          password,
          role: "employee",
          company: req.companyId,
          employeeRef: saved.id,
        });
        userCreated = true;
      }
    }

    res.status(201).json({
      employee: saved,
      message: "Employee created successfully",
      ...(username && password && !userCreated
        ? {
            loginSkipped:
              "Employee login accounts are disabled for this company.",
          }
        : {}),
    });
  } catch (err) {
    console.error(err);
    if (err.message?.includes("UNIQUE")) {
      return res
        .status(400)
        .json({ error: "Employee ID or username already exists" });
    }
    res.status(500).json({ error: err.message });
  }
});

// ─── UPDATE employee (admin) ──────────────────────────────────────────────────
router.put("/:id", requireAdmin, async (req, res) => {
  try {
    // Strip fields that must never be updated directly
    const {
      username,
      password,
      _id,
      id,
      company,
      company_id,
      fullName,
      createdAt,
      updatedAt,
      ...updateData
    } = req.body;

    const employee = Employee.findOneAndUpdate(
      { _id: req.params.id, company: req.companyId },
      updateData,
    );
    if (!employee) return res.status(404).json({ error: "Employee not found" });

    // Generate QR code if somehow missing
    if (!employee.qrCode) {
      const comp = Company.findById(req.companyId);
      const cardUrl = `${process.env.FRONTEND_URL}/verify/${comp.slug}/${employee.employeeId}`;
      employee.qrCode = await QRCode.toDataURL(cardUrl, {
        errorCorrectionLevel: "H",
      });
      Employee.save(employee);
    }

    res.json({ employee, message: "Employee updated successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// ─── UPDATE own profile (employee) ───────────────────────────────────────────
router.patch("/profile", (req, res) => {
  try {
    if (req.user.role === "admin") {
      return res.status(403).json({ error: "Use admin endpoint" });
    }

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

    const employee = Employee.findByIdAndUpdate(
      req.user.employeeRef,
      updateData,
    );
    res.json({ employee, message: "Profile updated successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── REACTIVATE employee (admin) ─────────────────────────────────────────────
router.patch("/:id/reactivate", requireAdmin, (req, res) => {
  try {
    const employee = Employee.findOneAndUpdate(
      { _id: req.params.id, company: req.companyId },
      { isActive: true },
    );
    if (!employee) return res.status(404).json({ error: "Employee not found" });
    res.json({ employee, message: "Employee reactivated successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── DEACTIVATE employee — soft delete (admin) ────────────────────────────────
router.delete("/:id", requireAdmin, (req, res) => {
  try {
    const employee = Employee.findOneAndUpdate(
      { _id: req.params.id, company: req.companyId },
      { isActive: false },
    );
    if (!employee) return res.status(404).json({ error: "Employee not found" });
    res.json({ message: "Employee deactivated successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
