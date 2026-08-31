const { sql } = require("../config/pgDb");

const upload = async (req, res) => {
  try {
    const { userId } = req.params;
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    const imageUrl = `/images/${req.file.filename}`;
    if (userId && userId !== "undefined") {
      await sql`UPDATE users SET avatar_img = ${imageUrl} WHERE id = ${userId}`;
    }

    res.status(200).json({ message: "success", imageUrl });
  } catch (error) {
    console.error("Upload error:", error);
    res.status(500).json({ message: "Failed to upload image: " + error.message });
  }
};

module.exports = { upload };

