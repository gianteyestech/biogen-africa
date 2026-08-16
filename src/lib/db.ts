import "server-only";
import mysql from "mysql2/promise";

if (!process.env.DB_PASSWORD) {
  throw new Error("Missing required environment variable: DB_PASSWORD. Please set it in your .env file.");
}

const pool = mysql.createPool({
  host: process.env.DB_HOST || "srv2216.hstgr.io",
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || "u564667558_getbgdb",
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || "u564667558_getbgdb",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  connectTimeout: 3000,
  ssl: {
    rejectUnauthorized: false,
  },
});

export default pool;
