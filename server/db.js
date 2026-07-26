import mysql from 'mysql2/promise';

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'math_btvn_db',
  port: Number(process.env.DB_PORT) || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
};

// Enable SSL when connecting to Cloud MySQL (Aiven, PlanetScale, Supabase, Railway)
if (process.env.DB_SSL === 'true' || process.env.DB_HOST?.includes('aiven') || process.env.DB_HOST?.includes('tidbcloud')) {
  dbConfig.ssl = { rejectUnauthorized: false };
}

const pool = mysql.createPool(dbConfig);

export default pool;
