import db from "../config/database.js";
import Company from "./Company.js";

/**
 * PARSE FUNCTION:
 * Converts raw SQL database rows into a structured JavaScript object.
 * Maps snake_case database columns to camelCase object keys and
 * handles JSON parsing for nested objects/arrays.
 */
const parse = (row, populateCompany = false) => {
  if (!row) return null;
  const emp = {
    _id: row.id,
    id: row.id,
    firstName: row.first_name,
    lastName: row.last_name,
    fullName: `${row.first_name} ${row.last_name}`,
    employee_id: row.employee_id,
    company: populateCompany ? null : row.company_id,
    company_id: row.company_id,
    department: row.department || "",
    jobTitle: row.job_title || "",
    bloodGroup: row.blood_group || "",
    cnic: row.cnic || "",
    dob: row.dob || null,
    cnicIssueDate: row.cnic_issue_date || null,
    cnicExpiryDate: row.cnic_expiry_date || null,
    joiningDate: row.joining_date || null,
    email: row.email || "",
    phone: row.phone || "",
    bio: row.bio || "",
    profilePicture: row.profile_picture || "",
    emergencyContact: safeParseObj(row.emergency_contact, {
      name: "",
      phone: "",
      relation: "",
    }),
    dependents: safeParseArray(row.dependents),
    isActive: row.is_active === 1,
    qrCode: row.qr_code || "",
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };

  /**
   * RELATIONSHIP HANDLING:
   * If populateCompany is true, it fetches the related company data
   * using the Company model's findById method.
   */
  if (populateCompany) {
    emp.company = Company.findById(row.company_id);
  }

  return emp;
};

/**
 * UTILITY: safeParseObj
 * Safely parses a JSON string into an object. Returns a fallback
 * object if parsing fails to prevent code crashes.
 */
const safeParseObj = (val, fallback = {}) => {
  try {
    return JSON.parse(val || "{}");
  } catch {
    return fallback;
  }
};

/**
 * UTILITY: safeParseArray
 * Safely parses a JSON string into an array. Returns an empty
 * array if parsing fails.
 */
const safeParseArray = (val) => {
  try {
    return JSON.parse(val || "[]");
  } catch {
    return [];
  }
};

/**
 * CONFIGURATION: FIELD_MAP
 * Maps the JavaScript application keys to the corresponding
 * SQL database column names for dynamic query building.
 */
const FIELD_MAP = {
  firstName: "first_name",
  lastName: "last_name",
  employeeId: "employee_id",
  department: "department",
  jobTitle: "job_title",
  bloodGroup: "blood_group",
  cnic: "cnic",
  dob: "dob",
  cnicIssueDate: "cnic_issue_date",
  cnicExpiryDate: "cnic_expiry_date",
  joiningDate: "joining_date",
  email: "email",
  phone: "phone",
  bio: "bio",
  profilePicture: "profile_picture",
  emergencyContact: "emergency_contact",
  dependents: "dependents",
  isActive: "is_active",
  qrCode: "qr_code",
  company: "company_id",
};

/**
 * TYPE SETS:
 * Used by the serializer to determine which fields need
 * JSON stringification or Boolean-to-Integer conversion.
 */
const JSON_FIELDS = new Set(["emergencyContact", "dependents"]);
const BOOL_FIELDS = new Set(["isActive"]);
const COMPANY_FIELD = "company";

/**
 * UTILITY: serializeValue
 * Prepares JavaScript values for SQL insertion. Converts
 * objects to JSON strings and Booleans to 1 or 0.
 */
const serializeValue = (jsKey, val) => {
  if (JSON_FIELDS.has(jsKey)) return JSON.stringify(val);
  if (BOOL_FIELDS.has(jsKey)) return val ? 1 : 0;
  if (jsKey === COMPANY_FIELD) return val;
  return val;
};

/**
 * EMPLOYEE DATA ACCESS OBJECT (DAO):
 * Contains all CRUD methods (Create, Read, Update, Delete)
 * to interact with the 'employees' table.
 */
const Employee = {
  /**
   * COUNT:
   * Returns the total number of employees, optionally
   * filtered by a specific company.
   */
  countDocuments(where = {}) {
    if (where.company !== undefined) {
      return (
        db
          .prepare(`SELECT COUNT(*) as cnt FROM employees WHERE company_id = ?`)
          .get(where.company)?.cnt ?? 0
      );
    }
    return db.prepare(`SELECT COUNT(*) as cnt FROM employees`).get()?.cnt ?? 0;
  },

  //READ

  /**
   * FIND (Multiple):
   * Fetches multiple employees with support for filtering,
   * search ($or), pagination (limit/skip), and population.
   */
  find(where = {}, opts = {}) {
    let sql = `SELECT * FROM employees WHERE 1=1`;
    const params = [];

    if (where.company !== undefined) {
      sql += ` AND company_id = ?`;
      params.push(where.company);
    }
    if (where.isActive !== undefined) {
      sql += ` AND is_active = ?`;
      params.push(where.isActive ? 1 : 0);
    }
    if (where.department !== undefined) {
      sql += ` AND department = ?`;
      params.push(where.department);
    }

    /**
     * SEARCH LOGIC:
     * Handles complex "OR" queries for first name, last name,
     * employee ID, or email search terms.
     */
    if (where.$or) {
      const parts = where.$or.map(() => {
        return `(first_name LIKE ? OR last_name LIKE ? OR employee_id LIKE ? OR email LIKE ?)`;
      });
      sql += ` AND (${parts.join(" OR ")})`;
      where.$or.forEach((o) => {
        const val = Object.values(o)[0]?.$regex
          ? `%${Object.values(o)[0].$regex}%`
          : `%${Object.values(o)[0]}%`;
        params.push(val, val, val, val);
      });
    }

    sql += ` ORDER BY created_at DESC`;

    if (opts.skip !== undefined)
      sql += ` LIMIT ${parseInt(opts.limit ?? 9999)} OFFSET ${parseInt(opts.skip)}`;
    else if (opts.limit !== undefined) sql += ` LIMIT ${parseInt(opts.limit)}`;

    const rows = db.prepare(sql).all(...params);
    const populate = opts.populate !== false;
    return rows.map((r) => parse(r, populate));
  },

  /**
   * FIND BY ID:
   * Retrieves a single employee record using the primary key ID.
   */
  findById(id, populate = true) {
    const row = db.prepare(`SELECT * FROM employees WHERE id = ?`).get(id);
    return parse(row, populate);
  },

  /**
   * FIND ONE:
   * Retrieves a single employee record based on specific
   * filters like employeeId or email.
   */
  findOne(where = {}, populate = true) {
    let sql = `SELECT * FROM employees WHERE 1=1`;
    const params = [];

    if (where.employeeId !== undefined) {
      sql += ` AND employee_id = ?`;
      params.push(where.employeeId);
    }
    if (where.company !== undefined) {
      sql += ` AND company_id = ?`;
      params.push(where.company);
    }
    if (where.isActive !== undefined) {
      sql += ` AND is_active = ?`;
      params.push(where.isActive ? 1 : 0);
    }
    if (where._id !== undefined) {
      sql += ` AND id = ?`;
      params.push(where._id);
    }

    const row = db.prepare(sql).get(...params);
    return parse(row, populate);
  },

  /**
   * UPDATE WRAPPERS:
   * Public methods to update records by ID or by a custom filter.
   */
  findByIdAndUpdate(id, data, opts = {}) {
    return this._update({ _id: id }, data);
  },

  findOneAndUpdate(where = {}, data = {}, opts = {}) {
    return this._update(where, data);
  },

  /**
   * INTERNAL _UPDATE ENGINE:
   * Dynamically constructs a SQL UPDATE statement based
   * on the fields provided in the 'data' object.
   */
  _update(where, data) {
    const fields = [];
    const params = {};

    for (const [jsKey, sqlCol] of Object.entries(FIELD_MAP)) {
      if (data[jsKey] === undefined) continue;

      let serialized = serializeValue(jsKey, data[jsKey]);

      if (serialized === undefined) serialized = null;

      if (typeof serialized === "object" && serialized !== null) {
        serialized = JSON.stringify(serialized);
      }

      fields.push(`${sqlCol} = @${sqlCol}`);
      params[sqlCol] = serialized;
    }

    if (fields.length === 0) {
      const id = where._id ?? where.id;
      return this.findById(id);
    }

    fields.push(`updated_at = datetime('now')`);

    let sql = `UPDATE employees SET ${fields.join(", ")} WHERE 1=1`;
    if (where._id !== undefined) {
      sql += ` AND id = @_wid`;
      params._wid = where._id;
    }
    if (where.company !== undefined) {
      sql += ` AND company_id = @_wco`;
      params._wco = where.company;
    }
    if (where.employeeId !== undefined) {
      sql += ` AND employee_id = @_wei`;
      params._wei = where.employeeId;
    }

    db.prepare(sql).run(params);

    const id = where._id ?? where.id;
    return this.findById(id);
  },

  /**
   * SAVE (Specific Update):
   * Updates specific fields (currently just qr_code) for an
   * existing employee instance.
   */
  save(emp) {
    if (!emp) return null;
    db.prepare(
      `
      UPDATE employees
      SET qr_code    = @qr_code,
          updated_at = datetime('now')
      WHERE id = @id
    `,
    ).run({ id: emp._id ?? emp.id, qr_code: emp.qrCode ?? "" });
    return this.findById(emp._id ?? emp.id);
  },

  //CREATE

  /**
   * CREATE:
   * Inserts a new employee record into the database.
   * Includes default values for dates and status.
   */
  async create(data) {
    const stmt = db.prepare(`
      INSERT INTO employees
        (first_name, last_name, employee_id, company_id, department, job_title,
         blood_group, cnic, dob, cnic_issue_date, cnic_expiry_date, joining_date,
         email, phone, bio, profile_picture, emergency_contact, dependents,
         is_active, qr_code)
      VALUES
        (@first_name, @last_name, @employee_id, @company_id, @department, @job_title,
         @blood_group, @cnic, @dob, @cnic_issue_date, @cnic_expiry_date, @joining_date,
         @email, @phone, @bio, @profile_picture, @emergency_contact, @dependents,
         @is_active, @qr_code)
    `);

    const result = stmt.run({
      first_name: data.firstName,
      last_name: data.lastName,
      employee_id: data.employeeId,
      company_id: data.company ?? data.company_id,
      department: data.department ?? "",
      job_title: data.jobTitle ?? "",
      blood_group: data.bloodGroup ?? "",
      cnic: data.cnic ?? "",
      dob: data.dob ?? null,
      cnic_issue_date: data.cnicIssueDate ?? null,
      cnic_expiry_date: data.cnicExpiryDate ?? null,
      joining_date: data.joiningDate ?? new Date().toISOString(),
      email: data.email ?? "",
      phone: data.phone ?? "",
      bio: data.bio ?? "",
      profile_picture: data.profilePicture ?? "",
      emergency_contact: JSON.stringify(
        data.emergencyContact ?? { name: "", phone: "", relation: "" },
      ),
      dependents: JSON.stringify(data.dependents ?? []),
      is_active: data.isActive !== false ? 1 : 0,
      qr_code: data.qrCode ?? "",
    });

    return this.findById(result.lastInsertRowid);
  },

  //DELETE

  /**
   * DELETE:
   * Hard deletes an employee record from the table by ID.
   */
  delete(id) {
    return db.prepare(`DELETE FROM employees WHERE id = ?`).run(id);
  },
};

export default Employee;
