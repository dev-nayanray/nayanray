import express from "express";
import { Op } from "sequelize";
import SiteSetting from "../models/SiteSetting.js";
import { CONTENT_KEYS } from "../lib/contentBlocks.js";

const router = express.Router();

// GET /api/content — every saved portfolio section, by key. A key that was
// never saved is left out, and the site uses its built-in version.
router.get("/", async (req, res) => {
  try {
    const rows = await SiteSetting.findAll({ where: { key: { [Op.in]: CONTENT_KEYS } } });
    const out = {};
    for (const row of rows) out[row.key] = row.value;
    res.set("Cache-Control", "public, max-age=60");
    res.json(out);
  } catch (error) {
    console.error("Error fetching content:", error);
    res.status(500).json({ error: "Failed to fetch content" });
  }
});

export default router;
