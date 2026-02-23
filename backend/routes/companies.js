import express from "express";
import Company from "../models/Company.js";
import { authenticate, requireAdmin } from "../middleware/auth.js";

const router = express.Router();

// GET /api/companies/mine
router.get("/mine", authenticate, async (req, res) => {
  try {
    const company = await Company.findById(req.user.company);
    if (!company) return res.status(404).json({ error: "Company not found" });
    res.json({ company });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// PUT /api/companies/mine
router.put("/mine", authenticate, requireAdmin, async (req, res) => {
  try {
    const allowedFields = [
      "logo",
      "themeColor",
      "address",
      "website",
      "phone",
      "email",
      "departments",
    ];
    const updateData = {};
    allowedFields.forEach((f) => {
      if (req.body[f] !== undefined) updateData[f] = req.body[f];
    });

    const company = await Company.findByIdAndUpdate(
      req.user.company,
      updateData,
      { new: true },
    );
    res.json({ company, message: "Company updated" });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
