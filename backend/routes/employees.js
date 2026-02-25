import express from "express";
import QRCode from "qrcode";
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

const companyAllowsEmployeeLogin = (companyId) => {
  const company = Company.findById(companyId);
  return company?.allowEmployeeLogin !== false;
};

router.get("/", requireAdmin, async (req, res) => {
  try {
    const { department, search, page = 1, limit = 20 } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = Employee.countDocuments({ company: req.companyId });

    const findQuery = { company: req.companyId, isActive: true };
    if (department) findQuery.department = department;
    if (search) {
      findQuery.$or = [
        { firstName: { $regex: search, $options: "i" } },
        { lastName: { $regex: search, $options: "i" } },
        { employeeId: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    const employees = Employee.find(findQuery, {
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
      const company = Company.findById(req.companyId);
      const count = Employee.countDocuments({ company: req.companyId });
      employeeData.employeeId = `${company.slug.toUpperCase()}-EMP-${String(count + 1).padStart(3, "0")}`;
    }

    employeeData.company = req.companyId;

    const employee = await Employee.create(employeeData);

    const company = Company.findById(req.companyId);
    const cardUrl = `${process.env.FRONTEND_URL}/verify/${company.slug}/${employee.employeeId}`;
    const qrCode = await QRCode.toDataURL(cardUrl, {
      errorCorrectionLevel: "H",
      margin: 2,
      color: { dark: "#1a1a2e", light: "#ffffff" },
    });

    employee.qrCode = qrCode;
    const saved = Employee.save(employee);

    let userCreated = false;
    if (username && password) {
      if (companyAllowsEmployeeLogin(req.companyId)) {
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

router.put("/:id", requireAdmin, async (req, res) => {
  try {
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

    if (!employee.qrCode) {
      const company = Company.findById(req.companyId);
      const cardUrl = `${process.env.FRONTEND_URL}/verify/${company.slug}/${employee.employeeId}`;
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
