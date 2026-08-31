const { sql } = require("../config/pgDb");

const initDatabase = async () => {
  try {
    console.log("Initializing database tables...");
    await sql`CREATE EXTENSION IF NOT EXISTS "uuid-ossp";`;

    // Users table
    await sql`
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        email VARCHAR(100) UNIQUE NOT NULL,
        name VARCHAR(100) NOT NULL,
        password TEXT NOT NULL,
        avatar_img TEXT,
        currency_type VARCHAR(10) DEFAULT 'MNT',
        balance NUMERIC DEFAULT 0,
        bio TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `;

    // Categories table
    await sql`
      CREATE TABLE IF NOT EXISTS category (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        name VARCHAR(100) NOT NULL,
        description TEXT,
        category_img TEXT,
        category_color VARCHAR(50) DEFAULT '#0166FF',
        iconname VARCHAR(50) DEFAULT 'home',
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `;

    // Transactions table
    await sql`
      CREATE TABLE IF NOT EXISTS transaction (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        category_id UUID REFERENCES category(id) ON DELETE SET NULL,
        name VARCHAR(100) NOT NULL,
        amount NUMERIC NOT NULL,
        transaction_type VARCHAR(10) NOT NULL DEFAULT 'EXP',
        description TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `;

    // Seed default categories if none exist
    const categories = await sql`SELECT count(*) FROM category WHERE user_id IS NULL;`;
    if (parseInt(categories[0].count, 10) === 0) {
      console.log("Seeding default categories...");
      const defaultCategories = [
        { name: "Food & Drinks", iconname: "food", category_color: "#FF4545", description: "Food & Drinks" },
        { name: "Shopping", iconname: "shopping", category_color: "#FB8C00", description: "Shopping" },
        { name: "Housing", iconname: "home", category_color: "#0166FF", description: "Housing" },
        { name: "Transportation", iconname: "transport", category_color: "#16A34A", description: "Transportation" },
        { name: "Life & Entertainment", iconname: "entertainment", category_color: "#9333EA", description: "Life & Entertainment" },
        { name: "Communication, PC", iconname: "communication", category_color: "#0284C7", description: "Communication & PC" },
        { name: "Financial expenses", iconname: "financial", category_color: "#D97706", description: "Financial expenses" },
        { name: "Investments", iconname: "investment", category_color: "#0D9488", description: "Investments" },
        { name: "Income / Salary", iconname: "salary", category_color: "#22C55E", description: "Salary / Income" },
        { name: "Others", iconname: "others", category_color: "#64748B", description: "Other expenses" },
      ];

      for (const cat of defaultCategories) {
        await sql`
          INSERT INTO category (name, iconname, category_color, description)
          VALUES (${cat.name}, ${cat.iconname}, ${cat.category_color}, ${cat.description})
        `;
      }
      console.log("Seeded default categories.");
    }

    console.log("Database initialized successfully.");
  } catch (error) {
    console.error("Database initialization error:", error.message);
  }
};

module.exports = { initDatabase };

if (require.main === module) {
  initDatabase().then(() => process.exit(0));
}

