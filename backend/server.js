
const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/authRoutes");
const financeRoutes = require("./routes/financeRoutes");

const app = express();

const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/finance", financeRoutes);

// Health check
app.get("/", (req, res) => {
  res.status(200).json({
    message: "Personal Finance Tracker API is running!"
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
