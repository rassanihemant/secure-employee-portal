import db from "../config/database.js";

const parse = (row) => {
  if (!row) return null;
  return {
    _id: row.id,
    id: row.id,
    employeeId: row.employee_id,
    otp: row.otp,
    channel: row.channel,
    attempts: row.attempts,
    isUsed: row.is_used === 1,
    expiresAt: new Date(row.expires_at),
    createdAt: row.created_at,
  };
};

const Otp = {
  findOne(where = {}) {
    let sql = `SELECT * FROM otps WHERE 1=1`;
    const params = [];

    if (where.employeeId !== undefined) {
      sql += ` AND employee_id = ?`;
      params.push(where.employeeId);
    }
    if (where.isUsed !== undefined) {
      sql += ` AND is_used = ?`;
      params.push(where.isUsed ? 1 : 0);
    }
    if (where.expiresAt?.$gt !== undefined) {
      sql += ` AND expires_at > datetime('now')`;
    }

    sql += ` ORDER BY created_at DESC LIMIT 1`;

    return parse(db.prepare(sql).get(...params));
  },

  async create(data) {
    const stmt = db.prepare(`
      INSERT INTO otps (employee_id, otp, channel, attempts, is_used, expires_at)
      VALUES (@employee_id, @otp, @channel, @attempts, @is_used, @expires_at)
    `);
    const result = stmt.run({
      employee_id: data.employeeId,
      otp: data.otp,
      channel: data.channel,
      attempts: data.attempts ?? 0,
      is_used: 0,
      expires_at:
        data.expiresAt instanceof Date
          ? data.expiresAt.toISOString()
          : data.expiresAt,
    });
    return parse(
      db.prepare(`SELECT * FROM otps WHERE id = ?`).get(result.lastInsertRowid),
    );
  },

  deleteMany(where = {}) {
    let sql = `DELETE FROM otps WHERE 1=1`;
    const params = [];
    if (where.employeeId !== undefined) {
      sql += ` AND employee_id = ?`;
      params.push(where.employeeId);
    }
    if (where.isUsed !== undefined) {
      sql += ` AND is_used = ?`;
      params.push(where.isUsed ? 1 : 0);
    }
    return db.prepare(sql).run(...params);
  },

  deleteOne(where = {}) {
    if (where._id !== undefined) {
      return db.prepare(`DELETE FROM otps WHERE id = ?`).run(where._id);
    }
    if (where.employeeId !== undefined) {
      return db
        .prepare(`DELETE FROM otps WHERE employee_id = ?`)
        .run(where.employeeId);
    }
  },

  save(otpRecord) {
    db.prepare(
      `
      UPDATE otps
      SET attempts = @attempts,
          is_used  = @is_used
      WHERE id = @id
    `,
    ).run({
      id: otpRecord.id ?? otpRecord._id,
      attempts: otpRecord.attempts,
      is_used: otpRecord.isUsed ? 1 : 0,
    });
    return otpRecord;
  },

  deleteExpired() {
    return db
      .prepare(`DELETE FROM otps WHERE expires_at <= datetime('now')`)
      .run();
  },
};

export default Otp;
