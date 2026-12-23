import { DataTypes } from "sequelize";
import { sequelize } from "./index.js";

/* Remembers which one-time content updates already ran, so restarting the
 * server never brings back a project or post deleted in the admin panel. */
const ContentRelease = sequelize.define("ContentRelease", {
  key: { type: DataTypes.STRING, primaryKey: true },
});

export default ContentRelease;
