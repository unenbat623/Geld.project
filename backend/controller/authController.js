const { sql } = require("../config/pgDb");
const bcrypt = require("bcrypt");

const signup = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email, and password are required" });
    }

    const findUser = await sql`SELECT email FROM users WHERE email=${email}`;
    if (findUser.length > 0) {
      return res.status(400).json({ message: "User email already exists" });
    }

    const hashedPassword = bcrypt.hashSync(password, 10);
    const data = await sql`
      INSERT INTO users(email, name, password, currency_type, balance)
      VALUES(${email}, ${name}, ${hashedPassword}, 'MNT', 0)
      RETURNING id, name, email, avatar_img, currency_type, balance, created_at
    `;
    const user = data[0];
    res.status(201).json({ message: "success", user });
  } catch (error) {
    console.error("Signup error:", error);
    res.status(500).json({ message: "Signup failed: " + (error.message || "server error") });
  }
};

const signin = async (req, res) => {
  try {
    const { userEmail, userPassword, email, password } = req.body;
    const targetEmail = userEmail || email;
    const targetPassword = userPassword || password;

    if (!targetEmail || !targetPassword) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const findUser = await sql`SELECT * FROM users WHERE email=${targetEmail}`;

    if (findUser.length === 0) {
      return res.status(400).json({ message: "User not found" });
    }

    const isCheck = bcrypt.compareSync(targetPassword, findUser[0].password);

    if (!isCheck) {
      return res.status(400).json({ message: "Wrong email or password" });
    }

    const { password: _, ...user } = findUser[0];

    res.status(200).json({ message: "success", user });
  } catch (error) {
    console.error("Signin error:", error);
    res.status(500).json({ message: "Signin failed: " + (error.message || "server error") });
  }
};

const addCategory = async (req, res) => {
  try {
    const { name, description, category_img, category_color, iconname, user_id } = req.body;
    if (!name) {
      return res.status(400).json({ message: "Category name is required" });
    }

    const data = await sql`
      INSERT INTO category(name, description, category_img, category_color, iconname, user_id)
      VALUES(
        ${name},
        ${description || name},
        ${category_img || null},
        ${category_color || "#0166FF"},
        ${iconname || "home"},
        ${user_id || null}
      )
      RETURNING *
    `;
    res.status(201).json({ message: "success", category: data[0] });
  } catch (error) {
    console.error("Add category error:", error);
    res.status(500).json({ message: "Failed to add category: " + error.message });
  }
};

const getCategory = async (req, res) => {
  try {
    const { user_id } = req.query;
    let data;
    if (user_id) {
      data = await sql`
        SELECT * FROM category
        WHERE user_id IS NULL OR user_id = ${user_id}
        ORDER BY created_at ASC
      `;
    } else {
      data = await sql`SELECT * FROM category ORDER BY created_at ASC`;
    }
    res.status(200).json({ message: "Category", data });
  } catch (error) {
    console.error("Get category error:", error);
    res.status(500).json({ message: "Failed to load categories: " + error.message });
  }
};

module.exports = {
  signup,
  signin,
  addCategory,
  getCategory,
};

