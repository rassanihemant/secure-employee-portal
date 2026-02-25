import Database from "better-sqlite3";
import { fileURLToPath } from "url";
import path from "path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, "..", "employee_portal.db");

const db = new Database(DB_PATH);

db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

db.exec(`

  CREATE TABLE IF NOT EXISTS companies (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    name         TEXT    NOT NULL,
    slug         TEXT    NOT NULL UNIQUE COLLATE NOCASE,
    logo         TEXT    DEFAULT '',
    theme_color  TEXT    DEFAULT '#1a56db',
    accent_color TEXT    DEFAULT '#c9a84c',
    departments  TEXT    DEFAULT '[]',
    address      TEXT    DEFAULT '',
    website      TEXT    DEFAULT '',
    phone        TEXT    DEFAULT '',
    email        TEXT    DEFAULT '',
    is_active    INTEGER DEFAULT 1,
    created_at   TEXT    DEFAULT (datetime('now')),
    updated_at   TEXT    DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS users (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    username     TEXT    NOT NULL UNIQUE,
    password     TEXT    NOT NULL,
    role         TEXT    NOT NULL CHECK(role IN ('admin','employee')),
    company_id   INTEGER NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    employee_ref INTEGER REFERENCES employees(id) ON DELETE SET NULL,
    is_active    INTEGER DEFAULT 1,
    last_login   TEXT,
    created_at   TEXT    DEFAULT (datetime('now')),
    updated_at   TEXT    DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS employees (
    id                  INTEGER PRIMARY KEY AUTOINCREMENT,
    first_name          TEXT    NOT NULL,
    last_name           TEXT    NOT NULL,
    employee_id         TEXT    NOT NULL UNIQUE,
    company_id          INTEGER NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    department          TEXT    NOT NULL DEFAULT '',
    job_title           TEXT    NOT NULL DEFAULT '',
    blood_group         TEXT    DEFAULT '',
    cnic                TEXT    DEFAULT '',
    dob                 TEXT,
    cnic_issue_date     TEXT,
    cnic_expiry_date    TEXT,
    joining_date        TEXT    DEFAULT (datetime('now')),
    email               TEXT    NOT NULL DEFAULT '',
    phone               TEXT    NOT NULL DEFAULT '',
    bio                 TEXT    DEFAULT '',
    profile_picture     TEXT    DEFAULT '',
    emergency_contact   TEXT    DEFAULT '{"name":"","phone":"","relation":""}',
    dependents          TEXT    DEFAULT '[]',
    is_active           INTEGER DEFAULT 1,
    qr_code             TEXT    DEFAULT '',
    created_at          TEXT    DEFAULT (datetime('now')),
    updated_at          TEXT    DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS otps (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    employee_id TEXT    NOT NULL,
    otp         TEXT    NOT NULL,
    channel     TEXT    NOT NULL CHECK(channel IN ('email','phone')),
    attempts    INTEGER DEFAULT 0,
    is_used     INTEGER DEFAULT 0,
    expires_at  TEXT    NOT NULL,
    created_at  TEXT    DEFAULT (datetime('now'))
  );

`);

console.log("SQLite connected");

export default db;
