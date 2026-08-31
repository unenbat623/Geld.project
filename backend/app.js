const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs");
require("dotenv").config();

const authRoutes = require("./routes/authRoutes");
const imageRoutes = require("./routes/imageRoutes");
const userRoutes = require("./routes/userRoutes");
const transactionRoutes = require("./routes/transactionRoutes");
const { initDatabase } = require("./utils/table_db");

const PORT = process.env.PORT || 8000;

const app = express();

app.use(express.json());
app.use(cors());

// Ensure images directory exists
const imagesDir = path.join(__dirname, "images");
if (!fs.existsSync(imagesDir)) {
  fs.mkdirSync(imagesDir, { recursive: true });
}
app.use("/images", express.static(imagesDir));
app.use(express.static(imagesDir));

app.get("/", (req, res) => {
  res.json({ message: "Geld Backend API is running smoothly." });
});

app.use("/auth", authRoutes);
app.use("/api/auth", authRoutes);
app.use("/image", imageRoutes);
app.use("/api/image", imageRoutes);
app.use("/users", userRoutes);
app.use("/api/users", userRoutes);
app.use("/transactions", transactionRoutes);
app.use("/api/transactions", transactionRoutes);


// Try initializing DB tables
initDatabase().catch((err) => {
  console.warn("DB Auto-init warning:", err.message);
});

app.listen(PORT, () => {
  console.log(`Server started on port ${PORT}`);
});

module.exports = app;

