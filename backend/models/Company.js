import db from "../config/database.js";

/**
 * PARSE FUNCTION:
 * Normalizes a database row into a structured JavaScript object.
 * Maps snake_case SQL columns to camelCase for the frontend and
 * ensures proper data types (like parsing the departments JSON array).
 */
const parse = (row) => {
  if (!row) return null;
  return {
    _id: row.id,
    id: row.id,
    name: row.name,
    slug: row.slug,
    logo: row.logo || "",
    themeColor: row.theme_color || "#1a56db",
    accentColor: row.accent_color || "#c9a84c",
    departments: safeParseArray(row.departments),
    address: row.address || "",
    website: row.website || "",
    phone: row.phone || "",
    email: row.email || "",
    isActive: row.is_active === 1,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
};

/**
 * UTILITY: safeParseArray
 * Prevents the application from crashing if the 'departments'
 * column contains invalid JSON or is empty.
 */
const safeParseArray = (val) => {
  try {
    return JSON.parse(val || "[]");
  } catch {
    return [];
  }
};

/**
 * COMPANY DATA ACCESS OBJECT (DAO):
 * Provides an interface to interact with the 'companies' table
 * using Mongoose-style method names.
 */
const Company = {
  //READ

  /**
   * FIND ALL:
   * Retrieves every company in the database, ordered by the
   * most recently created.
   */
  findAll() {
    return db
      .prepare(`SELECT * FROM companies ORDER BY created_at DESC`)
      .all()
      .map(parse);
  },

  /**
   * FIND BY ID:
   * Fetches a specific company record using its unique integer ID.
   */
  findById(id) {
    return parse(db.prepare(`SELECT * FROM companies WHERE id = ?`).get(id));
  },

  /**
   * FIND ONE:
   * A flexible query method that can look up a company by
   * its URL slug, its active status, or its ID.
   */
  findOne(where) {
    if (where.slug !== undefined && where.isActive !== undefined) {
      return parse(
        db
          .prepare(`SELECT * FROM companies WHERE slug = ? AND is_active = ?`)
          .get(where.slug, where.isActive ? 1 : 0),
      );
    }
    if (where.slug !== undefined) {
      return parse(
        db.prepare(`SELECT * FROM companies WHERE slug = ?`).get(where.slug),
      );
    }
    if (where.id !== undefined) {
      return this.findById(where.id);
    }
    return null;
  },

  //CREATE

  /**
   * CREATE:
   * Adds a new company to the database. Includes default
   * branding colors and handles JSON stringification for departments.
   */
  create(data) {
    const stmt = db.prepare(`
      INSERT INTO companies (name, slug, logo, theme_color, accent_color, departments,
                             address, website, phone, email, is_active)
      VALUES (@name, @slug, @logo, @theme_color, @accent_color, @departments,
              @address, @website, @phone, @email, @is_active)
    `);
    const result = stmt.run({
      name: data.name,
      slug: data.slug,
      logo: data.logo ?? "",
      theme_color: data.themeColor ?? "#1a56db",
      accent_color: data.accentColor ?? "#c9a84c",
      departments: JSON.stringify(data.departments ?? []),
      address: data.address ?? "",
      website: data.website ?? "",
      phone: data.phone ?? "",
      email: data.email ?? "",
      is_active: data.isActive !== false ? 1 : 0,
    });
    return this.findById(result.lastInsertRowid);
  },

  //UPDATE

  /**
   * FIND BY ID AND UPDATE:
   * Dynamically updates only the fields provided in the 'data' object.
   * Manages the mapping of JS camelCase keys to SQL snake_case columns.
   */
  findByIdAndUpdate(id, data) {
    const map = {
      logo: "logo",
      themeColor: "theme_color",
      accentColor: "accent_color",
      departments: "departments",
      address: "address",
      website: "website",
      phone: "phone",
      email: "email",
      isActive: "is_active",
    };
    const fields = [];
    const params = { id };

    /**
     * DYNAMIC SQL GENERATION:
     * Loops through the map to build the SET clause of the SQL query.
     */
    for (const [jsKey, sqlCol] of Object.entries(map)) {
      if (data[jsKey] !== undefined) {
        fields.push(`${sqlCol} = @${sqlCol}`);
        if (jsKey === "departments") {
          params[sqlCol] = JSON.stringify(data[jsKey]);
        } else if (jsKey === "isActive") {
          params[sqlCol] = data[jsKey] ? 1 : 0;
        } else {
          params[sqlCol] = data[jsKey];
        }
      }
    }
    if (fields.length === 0) return this.findById(id);

    // Automatically update the 'updated_at' timestamp
    fields.push(`updated_at = datetime('now')`);

    db.prepare(`UPDATE companies SET ${fields.join(", ")} WHERE id = @id`).run(
      params,
    );
    return this.findById(id);
  },

  //DELETE

  /**
   * DELETE:
   * Permanently removes a company record from the database by its ID.
   */
  delete(id) {
    return db.prepare(`DELETE FROM companies WHERE id = ?`).run(id);
  },
};

export default Company;
