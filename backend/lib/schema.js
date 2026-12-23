import { sequelize } from "../models/index.js";

/* ------------------------------------------------------------------ */
/*  Additive schema update, run at every start.                        */
/*                                                                    */
/*  Production used to skip sync() entirely, so columns and tables     */
/*  added to the models (BlogPost.content, Licenses, Proposals…)       */
/*  never reached the live database. This only ever ADDS missing       */
/*  tables, columns and indexes. It never drops or alters anything.   */
/* ------------------------------------------------------------------ */
export const ensureSchema = async () => {
  const qi = sequelize.getQueryInterface();
  const existing = new Set(
    (await qi.showAllTables()).map((t) => (typeof t === "string" ? t : t.tableName))
  );

  for (const model of Object.values(sequelize.models)) {
    const table = model.getTableName();
    if (!existing.has(table)) continue; // sync() below creates it

    const columns = await qi.describeTable(table);
    for (const [name, attribute] of Object.entries(model.getAttributes())) {
      const field = attribute.field || name;
      if (columns[field]) continue;
      // Existing rows can't satisfy NOT NULL without a default value.
      const needsNull = attribute.allowNull === false && attribute.defaultValue === undefined;
      await qi.addColumn(table, field, needsNull ? { ...attribute, allowNull: true } : attribute);
      console.log(`[db] Added missing column ${table}.${field}`);
    }
  }

  // Creates missing tables and indexes; leaves existing tables alone.
  await sequelize.sync();
};
