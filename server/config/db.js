import mysql from "mysql2/promise";
import { createTables } from "../models/index.js";

const required = ["MYSQL_HOST", "MYSQL_USER", "MYSQL_DATABASE"];
for (const name of required) {
  if (!process.env[name]) throw new Error(`${name} is required.`);
}

export const pool = mysql.createPool({
  host: process.env.MYSQL_HOST,
  port: Number(process.env.MYSQL_PORT || 3306),
  user: process.env.MYSQL_USER,
  password: process.env.MYSQL_PASSWORD || "",
  database: process.env.MYSQL_DATABASE,
  waitForConnections: true,
  connectionLimit: 10,
  maxIdle: 5,
  idleTimeout: 60000,
  enableKeepAlive: true,
  timezone: "Z"
});

export async function connectDatabase() {
  const connection = await pool.getConnection();
  try {
    await connection.ping();
    await createTables(connection);
  } finally {
    connection.release();
  }
  console.log("Connected to MySQL and initialized portfolio tables");
}
