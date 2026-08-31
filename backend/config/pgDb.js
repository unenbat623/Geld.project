const postgres = require("postgres");
require("dotenv").config();

const connectionString = process.env.DATABASE_URL;
const { PGHOST, PGDATABASE, PGUSER, PGPASSWORD, PGPORT, PGSSL } = process.env;

let sql;

if (connectionString) {
  sql = postgres(connectionString, {
    ssl: process.env.NODE_ENV === "production" || connectionString.includes("sslmode=require") ? "require" : undefined,
  });
} else if (PGHOST) {
  const isLocal = PGHOST === "localhost" || PGHOST === "127.0.0.1";
  sql = postgres({
    host: PGHOST,
    database: PGDATABASE,
    username: PGUSER,
    password: PGPASSWORD,
    port: PGPORT ? parseInt(PGPORT, 10) : 5432,
    ssl: PGSSL === "true" || (!isLocal && PGSSL !== "false") ? "require" : undefined,
  });
} else {
  // Mock/Fallback sql dummy handler if no postgres env configured so server boots without crash
  console.warn("⚠️ Postgres environment variables not found. Please provide DATABASE_URL or PG* variables.");
  sql = postgres({
    host: "localhost",
    database: "geld_db",
    username: "postgres",
    password: "",
    port: 5432,
  });
}

module.exports = { sql };

