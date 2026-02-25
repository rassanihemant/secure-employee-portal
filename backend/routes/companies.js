import express from "express";
import Company from "../models/Company.js";
import { authenticate, requireAdmin } from "../middleware/auth.js";

const router = express.Router();

router.get("/mine", authenticate, (req, res) => {
  try {
    const company = Company.findById(req.user.company_id);
    if (!company) return res.status(404).json({ error: "Company not found" });
    res.json({ company });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

router.put("/mine", authenticate, requireAdmin, (req, res) => {
  try {
    const allowedFields = [
      "logo",
      "themeColor",
      "accentColor",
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

    const company = Company.findByIdAndUpdate(req.user.company_id, updateData);
    res.json({ company, message: "Company updated" });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
