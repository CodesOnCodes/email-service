import express from "express";
import Tenant from "../models/Tenant.js";

const router = express.Router();

// PATCH /api/tenants/:id/update-smtp
router.patch("/:id/update-smtp", async (req, res) => {
  try {
    const { smtp } = req.body;

    if (!smtp?.host || !smtp?.port || !smtp?.user || !smtp?.pass) {
      return res.status(400).json({ error: "Incomplete SMTP config" });
    }

    const tenant = await Tenant.findByIdAndUpdate(
      req.params.id,
      { smtp },
      { new: true }
    );

    if (!tenant) {
      return res.status(404).json({ error: "Tenant not found" });
    }

    res.json({
      message: "SMTP config updated successfully",
      tenantId: tenant._id,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
