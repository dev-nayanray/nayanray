import { DataTypes } from "sequelize";
import { sequelize } from "./index.js";

/* Site-wide settings edited in the admin panel (contact details, links,
 * availability, facts row, resume link). One row per key; the public site
 * only reads the "site" row and falls back to its built-in values. */
const SiteSetting = sequelize.define("SiteSetting", {
  key: { type: DataTypes.STRING, primaryKey: true },
  value: { type: DataTypes.JSON, allowNull: false, defaultValue: {} },
});

export default SiteSetting;
