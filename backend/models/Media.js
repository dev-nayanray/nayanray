import { DataTypes } from "sequelize";
import { sequelize } from "./index.js";

/* Every file uploaded through the admin panel, so the media library can
 * list, reuse and clean them up. Files uploaded before this table existed
 * aren't listed. */
const Media = sequelize.define(
  "Media",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    url: { type: DataTypes.STRING(1000), allowNull: false },
    filename: { type: DataTypes.STRING, allowNull: false },
    kind: { type: DataTypes.STRING, allowNull: false, defaultValue: "image" }, // image | pdf
    mimeType: { type: DataTypes.STRING, allowNull: true },
    size: { type: DataTypes.INTEGER, allowNull: true },
    storage: { type: DataTypes.STRING, allowNull: false, defaultValue: "supabase" }, // supabase | local
  },
  { tableName: "Media", indexes: [{ fields: ["createdAt"] }] }
);

export default Media;
