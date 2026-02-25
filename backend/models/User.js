import db from "../config/database.js";
import bcrypt from "bcryptjs";
import Company from "./Company.js";

const parse = (row) => {
  if (!row) return null;
  return {
    _id: row.id,
    id: row.id,
    username: row.username,
    role: row.role,
    company: row.company_id,
    company_id: row.company_id,
    employeeRef: row.employee_ref,
    isActive: row.is_active === 1,
    lastLogin: row.last_login,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
};

const parseWithPassword = (row) => {
  if (!row) return null;
  return { ...parse(row), password: row.password };
};

const User = {
  //READ

  findById(id) {
    const row = db.prepare(`SELECT * FROM users WHERE id = ?`).get(id);
    if (!row) return null;
    const user = parse(row);
    user.company = Company.findById(row.company_id);
    return user;
  },

  findOne(where) {
    let row;
    if (where.username !== undefined) {
      row = db
        .prepare(`SELECT * FROM users WHERE username = ?`)
        .get(where.username);
    } else if (where.id !== undefined) {
      row = db.prepare(`SELECT * FROM users WHERE id = ?`).get(where.id);
    }
    if (!row) return null;
    const user = parseWithPassword(row);
    user.company = Company.findById(row.company_id);
    return user;
  },

  findByCompany(company_id) {
    return db
      .prepare(
        `SELECT * FROM users WHERE company_id = ? ORDER BY created_at DESC`,
      )
      .all(company_id)
      .map(parse);
  },

  //CREATE

  async create(data) {
    const hashed = await bcrypt.hash(data.password, 12);
    const stmt = db.prepare(`
      INSERT INTO users (username, password, role, company_id, employee_ref, is_active)
      VALUES (@username, @password, @role, @company_id, @employee_ref, @is_active)
    `);
    const result = stmt.run({
      username: data.username,
      password: hashed,
      role: data.role,
      company_id: data.company ?? data.company_id,
      employee_ref: data.employeeRef ?? data.employee_ref ?? null,
      is_active: 1,
    });
    return this.findById(result.lastInsertRowid);
  },

  async save(user) {
    const existing = db
      .prepare(`SELECT * FROM users WHERE id = ?`)
      .get(user._id ?? user.id);
    if (!existing) return null;

    let newPassword = existing.password;
    if (user.password && user.password !== existing.password) {
      newPassword = await bcrypt.hash(user.password, 12);
    }

    db.prepare(
      `
      UPDATE users
      SET password   = @password,
          last_login = @last_login,
          is_active  = @is_active,
          updated_at = datetime('now')
      WHERE id = @id
    `,
    ).run({
      id: user._id ?? user.id,
      password: newPassword,
      last_login: user.lastLogin
        ? (user.lastLogin.toISOString?.() ?? user.lastLogin)
        : null,
      is_active: user.isActive !== false ? 1 : 0,
    });

    return this.findById(user._id ?? user.id);
  },

  findByIdAndUpdate(id, data) {
    const allowed = ["role", "is_active", "last_login", "employee_ref"];
    const map = {
      role: "role",
      isActive: "is_active",
      lastLogin: "last_login",
      employeeRef: "employee_ref",
    };
    const fields = [];
    const params = { id };
    for (const [jsKey, sqlCol] of Object.entries(map)) {
      if (data[jsKey] !== undefined) {
        fields.push(`${sqlCol} = @${sqlCol}`);
        params[sqlCol] =
          jsKey === "isActive" ? (data[jsKey] ? 1 : 0) : data[jsKey];
      }
    }
    if (fields.length === 0) return this.findById(id);
    fields.push(`updated_at = datetime('now')`);
    db.prepare(`UPDATE users SET ${fields.join(", ")} WHERE id = @id`).run(
      params,
    );
    return this.findById(id);
  },

  async comparePassword(candidatePassword, hashedPassword) {
    return bcrypt.compare(candidatePassword, hashedPassword);
  },

  toJSON(user) {
    const obj = { ...user };
    delete obj.password;
    return obj;
  },
};

export default User;
