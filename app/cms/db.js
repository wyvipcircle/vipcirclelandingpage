import mysql from "mysql2/promise";

let pool;
let initialization;

export function dbConfigured() {
  return Boolean(process.env.DATABASE_URL || (process.env.DB_NAME && process.env.DB_USER && process.env.DB_PASSWORD));
}

const tables = [
  `CREATE TABLE IF NOT EXISTS vip_cms_content (
    section VARCHAR(40) NOT NULL PRIMARY KEY,
    body LONGTEXT NOT NULL,
    revision INT UNSIGNED NOT NULL,
    updated_by VARCHAR(254) NOT NULL,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
  `CREATE TABLE IF NOT EXISTS vip_cms_media (
    id CHAR(36) NOT NULL PRIMARY KEY,
    body LONGBLOB NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB`,
  `CREATE TABLE IF NOT EXISTS vip_cms_videos (
    id CHAR(36) NOT NULL PRIMARY KEY,
    body MEDIUMBLOB NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB`,
  `CREATE TABLE IF NOT EXISTS vip_cms_staff (
    email VARCHAR(254) NOT NULL PRIMARY KEY,
    password_hash VARCHAR(180) NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
  `CREATE TABLE IF NOT EXISTS vip_cms_sessions (
    token_hash CHAR(64) NOT NULL PRIMARY KEY,
    email VARCHAR(254) NOT NULL,
    role VARCHAR(12) NOT NULL,
    expires_at DATETIME NOT NULL,
    INDEX vip_cms_session_email (email),
    INDEX vip_cms_session_expiry (expires_at)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
  `CREATE TABLE IF NOT EXISTS vip_gathering_guests (
    id CHAR(36) NOT NULL PRIMARY KEY,
    event_id VARCHAR(48) NOT NULL,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(254) NOT NULL,
    phone VARCHAR(30) NOT NULL,
    contact VARCHAR(80) NOT NULL,
    country CHAR(2) NOT NULL,
    public_profile BOOLEAN NOT NULL DEFAULT FALSE,
    photo MEDIUMBLOB,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY vip_gathering_email (event_id, email),
    INDEX vip_gathering_roster (event_id, public_profile, created_at)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
  `CREATE TABLE IF NOT EXISTS vip_cms_attempts (
    account_hash CHAR(64) NOT NULL PRIMARY KEY,
    attempts INT UNSIGNED NOT NULL,
    expires_at DATETIME NOT NULL
  ) ENGINE=InnoDB`,
];

export async function getDatabase() {
  if (!dbConfigured()) throw new Error("CMS database has not been configured");

  if (!pool) {
    const url = process.env.DATABASE_URL;
    const connection = url ? new URL(url) : null;
    if (connection && connection.protocol !== "mysql:") throw new Error("CMS database URL must use mysql:");
    pool = mysql.createPool({
      host: connection?.hostname || process.env.DB_HOST || "127.0.0.1",
      port: Number(connection?.port || process.env.DB_PORT || 3306),
      user: connection ? decodeURIComponent(connection.username) : process.env.DB_USER,
      password: connection ? decodeURIComponent(connection.password) : process.env.DB_PASSWORD,
      database: connection ? decodeURIComponent(connection.pathname.slice(1)) : process.env.DB_NAME,
      charset: "utf8mb4",
      connectionLimit: 5,
      queueLimit: 25,
      connectTimeout: 5000,
    });
  }

  initialization ??= (async () => {
    for (const statement of tables) await pool.query(statement);
  })().catch((error) => {
    initialization = undefined;
    throw error;
  });

  await initialization;
  return pool;
}
