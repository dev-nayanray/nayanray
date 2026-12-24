import express from "express";
import SiteSetting from "../models/SiteSetting.js";
import { SITE_SETTINGS_KEY } from "../lib/siteSettings.js";

const router = express.Router();

// GET /api/settings — public site settings. Empty object until the owner
// saves them in the admin panel; the site then uses its built-in values.
router.get("/", async (req, res) => {
  try {
    const row = await SiteSetting.findByPk(SITE_SETTINGS_KEY);
    res.set("Cache-Control", "public, max-age=60");
    res.json(row?.value || {});
  } catch (error) {
    console.error("Error fetching site settings:", error);
    res.status(500).json({ error: "Failed to fetch site settings" });
  }
});

export default router;
