const path = require("path");
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const applicationRoutes = require("./routes/applicationRoutes");
const authRoutes = require("./routes/authRoutes");

dotenv.config({ path: path.resolve(__dirname, ".env") });

const app = express();

app.use(cors());
app.use(express.json());

// Ensure MongoDB connection is ready for serverless invocations
app.use("/api", async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch {
    res.status(500).json({
      success: false,
      message: "Database connection failed.",
    });
  }
});

app.use("/api/applications", applicationRoutes);
app.use("/api/auth", authRoutes);

app.get(["/", "/api"], (req, res) => {
  res.json({
    success: true,
    message: "CB-KARE Recruitment Portal API is running!",
  });
});

const startServer = async () => {
  try {
    await connectDB();

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

if (require.main === module) {
  startServer();
}

module.exports = app;
