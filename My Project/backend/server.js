
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config();

require("./database");

const settingsRoutes = require("./routes/settingsRoutes");
const aiRoutes = require("./routes/aiRoutes");
const postRoutes = require("./routes/postRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const authRoutes = require("./routes/authRoutes");
const linkedinRoutes = require("./routes/linkedinRoutes");

const app = express();

app.use(cors());
app.use(express.json());

// Make uploaded media publicly accessible.
app.use(
  "/uploads",
  express.static(path.join(__dirname, "uploads"))
);

// ROOT ROUTE
app.get("/", (req, res) => {
  res.json({
    message: "The Postify Backend is running!",
    database: "SQLite connected",
  });
});

// API ROUTES
app.use("/api/auth", authRoutes);
app.use("/api/auth/linkedin", linkedinRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/ai", aiRoutes);

// SERVER
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(
    `The Postify Backend running on port ${PORT}`
  );
});