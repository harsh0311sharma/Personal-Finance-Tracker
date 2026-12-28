
const express = require('express');
const router = express.Router();

const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

// JSON file location
const dataPath = path.join(__dirname, '../data/dummyData.json');

// Read JSON data
const getData = () => {
  return JSON.parse(fs.readFileSync(dataPath, 'utf8'));
};

// Save JSON data
const saveData = (data) => {
  fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));
};

// Password validation
const isValidPassword = (password) => {
  return (
    password.length >= 8 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /[0-9]/.test(password) &&
    /[^A-Za-z0-9]/.test(password)
  );
};

// 1. REGISTER API
// POST /api/auth/register

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, confirmPassword } = req.body;

    if (!name || !email || !password || !confirmPassword) {
      return res.status(400).json({
        message: 'All fields are required'
      });
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanName) {
      return res.status(400).json({
        message: 'Name cannot be empty'
      });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(cleanEmail)) {
      return res.status(400).json({
        message: 'Please enter a valid email address'
      });
    }

    // Check password restrictions
    if (!isValidPassword(password)) {
      return res.status(400).json({
        message: 'Password must contain at least 8 characters, one uppercase letter, one lowercase letter, one number and one special character'
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        message: 'Passwords do not match'
      });
    }

    const data = getData();

    // Check duplicate email
    const existingUser = data.users.find(
      u => u.email.toLowerCase() === cleanEmail
    );

    if (existingUser) {
      return res.status(409).json({
        message: 'Email is already registered'
      });
    }

    // Generate new user ID
    const newId = data.users.reduce(
      (max, user) => Math.max(max, Number(user.id) || 0),
      0
    ) + 1;

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = {
      id: newId,
      name: cleanName,
      email: cleanEmail,
      password: hashedPassword,
      isVerified: false,
      transactions: []
    };

    data.users.push(newUser);

    saveData(data);

    return res.status(201).json({
      message: 'Registration successful. Please verify your email.',
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        isVerified: newUser.isVerified
      }
    });

  } catch (error) {
    console.error('Registration error:', error);

    return res.status(500).json({
      message: 'Registration failed'
    });
  }
});


// 2. LOGIN API
// POST /api/auth/login

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: 'Please enter both email and password'
      });
    }

    const data = getData();

    const foundUser = data.users.find(
      u => u.email.toLowerCase() === email.trim().toLowerCase()
    );

    if (!foundUser) {
      return res.status(401).json({
        message: 'Invalid email or password'
      });
    }

    // New accounts must verify their email first
    if (foundUser.isVerified === false) {
      return res.status(403).json({
        message: 'Please verify your email before logging in'
      });
    }

    // Support existing demo accounts temporarily
    const passwordMatches = foundUser.password.startsWith('$2')
      ? await bcrypt.compare(password, foundUser.password)
      : password === foundUser.password;

    if (!passwordMatches) {
      return res.status(401).json({
        message: 'Invalid email or password'
      });
    }

    return res.status(200).json({
      message: 'Login successful!',
      user: {
        id: foundUser.id,
        name: foundUser.name,
        email: foundUser.email
      }
    });

  } catch (error) {
    console.error('Login error:', error);

    return res.status(500).json({
      message: 'Login failed'
    });
  }
});


// 3. GET ALL USERS API
// GET /api/auth/users

router.get('/users', (req, res) => {
  const data = getData();

  const safeUsers = data.users.map(
    ({ id, name, email, isVerified }) => ({
      id,
      name,
      email,
      isVerified: isVerified === true
    })
  );

  res.status(200).json(safeUsers);
});

module.exports = router;
