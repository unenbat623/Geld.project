const { sql } = require("../config/pgDb");

const getUser = async (req, res) => {
  try {
    const { userId, user_id } = req.params;
    const id = userId || user_id;

    const data = await sql`SELECT id, name, email, avatar_img, currency_type, balance, bio, created_at FROM users WHERE id=${id}`;
    if (data.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({ message: "success", user: data[0] });
  } catch (error) {
    console.error("Get user error:", error);
    res.status(500).json({ message: "Failed to fetch user: " + error.message });
  }
};

const updateUser = async (req, res) => {
  try {
    const { userId, user_id } = req.params;
    const id = userId || user_id;
    const {
      currency_type = null,
      balance = null,
      name = null,
      email = null,
      avatar_img = null,
      bio = null,
    } = req.body;

    const parsedBalance =
      balance !== null && balance !== undefined && balance !== ""
        ? parseFloat(balance)
        : null;

    const data = await sql`
      UPDATE users 
      SET 
        currency_type = COALESCE(${currency_type}, currency_type),
        balance = COALESCE(${parsedBalance}, balance),
        name = COALESCE(${name}, name),
        email = COALESCE(${email}, email),
        avatar_img = COALESCE(${avatar_img}, avatar_img),
        bio = COALESCE(${bio}, bio),
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ${id}
      RETURNING id, name, email, avatar_img, currency_type, balance, bio, created_at, updated_at
    `;

    if (data.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({ message: "success", user: data[0] });
  } catch (error) {
    console.error("Update user error:", error);
    res.status(500).json({ message: "Failed to update user: " + error.message });
  }
};


module.exports = { getUser, updateUser };

