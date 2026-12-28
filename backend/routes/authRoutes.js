
const express = require("express");
const router = express.Router();

const fs = require("fs");
const path = require("path");
const bcrypt = require("bcryptjs");

// JSON database location
const dataPath = path.join(__dirname, "../data/dummyData.json");

// Read database
const getData = () => {
  return JSON.parse(fs.readFileSync(dataPath, "utf8"));
};

// Save database
const saveData = (data) => {
  fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));
};

// Password validation
const isValidPassword = (password) => {
  return (
    typeof password === "string" &&
    password.length >= 8 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /[0-9]/.test(password) &&
    /[^A-Za-z0-9]/.test(password)
  );
};

// ======================================
// 1. REGISTER USER
// POST /api/auth/register
// ======================================

router.post("/register", async (req, res) => {
  try {
    const { name, email, password, confirmPassword } = req.body;

    // Check required fields
    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      !password ||
      !confirmPassword
    ) {
      return res.status(400).json({
        message: "All fields are required"
      });
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanName) {
      return res.status(400).json({
        message: "Name cannot be empty"
      });
    }

    // Validate email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(cleanEmail)) {
      return res.status(400).json({
        message: "Please enter a valid email address"
      });
    }

    // Validate password
    if (!isValidPassword(password)) {
      return res.status(400).json({
        message:
          "Password must contain at least 8 characters, one uppercase letter, one lowercase letter, one number and one special character"
      });
    }

    // Confirm password
    if (password !== confirmPassword) {
      return res.status(400).json({
        message: "Passwords do not match"
      });
    }

    const data = getData();

    // Check existing email
    const existingUser = data.users.find(
      (user) => user.email.toLowerCase() === cleanEmail
    );

    if (existingUser) {
      return res.status(409).json({
        message: "Email is already registered"
      });
    }

    // Generate unique user ID
    const newId =
      data.users.reduce(
        (max, user) => Math.max(max, Number(user.id) || 0),
        0
      ) + 1;

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new user
    const newUser = {
      id: newId,
      name: cleanName,
      email: cleanEmail,
      password: hashedPassword,
      isVerified: true,
      transactions: []
    };

    // Save user
    data.users.push(newUser);
    saveData(data);

    return res.status(201).json({
      message: "Registration successful!",
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email
      }
    });

  } catch (error) {
    console.error("Registration error:", error);

    return res.status(500).json({
      message: "Registration failed"
    });
  }
});


// ======================================
// 2. LOGIN USER
// POST /api/auth/login
// ======================================

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        message: "Please enter both email and password"
      });
    }

    const cleanEmail = email.trim().toLowerCase();

    const data = getData();

    // Find registered user
    const foundUser = data.users.find(
      (user) => user.email.toLowerCase() === cleanEmail
    );

    if (!foundUser) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    // Check password
    // Supports old demo accounts temporarily
    const isHashed = /^\$2[aby]\$/.test(foundUser.password);

    const passwordMatches = isHashed
      ? await bcrypt.compare(password, foundUser.password)
      : password === foundUser.password;

    if (!passwordMatches) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    // Login successful
    return res.status(200).json({
      message: "Login successful!",
      user: {
        id: foundUser.id,
        name: foundUser.name,
        email: foundUser.email
      }
    });

  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      message: "Login failed"
    });
  }
});


// ======================================
// 3. GET ALL USERS
// GET /api/auth/users
// ======================================

router.get("/users", (req, res) => {
  try {
    const data = getData();

    const safeUsers = data.users.map(
      ({ id, name, email, isVerified }) => ({
        id,
        name,
        email,
        isVerified: isVerified === true
      })
    );

    return res.status(200).json(safeUsers);

  } catch (error) {
    console.error("Get users error:", error);

    return res.status(500).json({
      message: "Unable to fetch users"
    });
  }
});

module.exports = router;
