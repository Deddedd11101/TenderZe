import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "@shared/schema";

const { Pool } = pg;

// For local development without PostgreSQL, use a stub
const DATABASE_URL = process.env.DATABASE_URL || "postgresql://localhost/zetender";

let pool: pg.Pool | null = null;
let db: any = null;

try {
  pool = new Pool({ connectionString: DATABASE_URL });
  db = drizzle(pool, { schema });
  console.log("Connected to PostgreSQL database");
} catch (err) {
  console.warn("Failed to connect to PostgreSQL, using fallback mode");
  // Fallback for development without database
  db = null;
}

export { pool, db };