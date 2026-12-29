const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

// Temporary OTP storage for local development
const otpStore = new Map();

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


// 3. FORGOT PASSWORD API
// POST /api/auth/forgot-password

router.post('/forgot-password', (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        message: 'Please enter your registered email'
      });
    }

    const cleanEmail = email.trim().toLowerCase();
    const data = getData();

    const user = data.users.find(
      u => u.email.toLowerCase() === cleanEmail
    );

    if (!user) {
      return res.status(404).json({
        message: 'Email is not registered'
      });
    }

    // Generate 6-digit OTP for local testing
    const otp = crypto.randomInt(100000, 1000000);

    // Store OTP for 5 minutes
    otpStore.set(cleanEmail, {
      otp: String(otp),
      expiresAt: Date.now() + 5 * 60 * 1000,
      attempts: 0,
      verified: false
    });

    return res.status(200).json({
      message: 'OTP generated successfully for local testing',
      otp: String(otp),
      expiresIn: '5 minutes'
    });

  } catch (error) {
    console.error('Forgot password error:', error);

    return res.status(500).json({
      message: 'Unable to generate OTP'
    });
  }
});

// 4. VERIFY RESET OTP API
// POST /api/auth/verify-reset-otp

router.post('/verify-reset-otp', (req, res) => {
  const { email, otp } = req.body;

  if (!email || !otp) {
    return res.status(400).json({
      message: 'Email and OTP are required'
    });
  }

  const cleanEmail = email.trim().toLowerCase();
  const record = otpStore.get(cleanEmail);

  if (!record) {
    return res.status(400).json({
      message: 'Please request a new OTP'
    });
  }

  if (Date.now() > record.expiresAt) {
    otpStore.delete(cleanEmail);
    return res.status(400).json({
      message: 'OTP has expired. Please request a new one'
    });
  }

  if (record.attempts >= 5) {
    otpStore.delete(cleanEmail);
    return res.status(429).json({
      message: 'Too many attempts. Please request a new OTP'
    });
  }

  if (String(otp) !== record.otp) {
    record.attempts++;
    return res.status(400).json({
      message: 'Invalid OTP'
    });
  }

  record.verified = true;

  return res.status(200).json({
    message: 'OTP verified successfully. You can now reset your password'
  });
});

// 5. RESET PASSWORD API
// POST /api/auth/reset-password

router.post('/reset-password', async (req, res) => {
  try {
    const { email, newPassword, confirmPassword } = req.body;

    if (!email || !newPassword || !confirmPassword) {
      return res.status(400).json({
        message: 'All fields are required'
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        message: 'Passwords do not match'
      });
    }

    if (!isValidPassword(newPassword)) {
      return res.status(400).json({
        message: 'Password must contain at least 8 characters, uppercase, lowercase, number and special character'
      });
    }

    const cleanEmail = email.trim().toLowerCase();
    const record = otpStore.get(cleanEmail);

    if (!record || !record.verified) {
      return res.status(403).json({
        message: 'Please verify OTP first'
      });
    }

    if (Date.now() > record.expiresAt) {
      otpStore.delete(cleanEmail);
      return res.status(400).json({
        message: 'OTP has expired. Please request a new one'
      });
    }

    const data = getData();

    const user = data.users.find(
      u => u.email.toLowerCase() === cleanEmail
    );

    if (!user) {
      otpStore.delete(cleanEmail);
      return res.status(404).json({
        message: 'User not found'
      });
    }

    user.password = await bcrypt.hash(newPassword, 10);

    saveData(data);
    otpStore.delete(cleanEmail);

    return res.status(200).json({
      message: 'Password reset successful. Please login with your new password'
    });

  } catch (error) {
    console.error('Reset password error:', error);

    return res.status(500).json({
      message: 'Password reset failed'
    });
  }
});

// 6. GET ALL USERS API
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
