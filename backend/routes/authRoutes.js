// backend/routes/authRoutes.js
const express = require('express');
const router = express.Router();
const { users, transactions } = require('../data/dummyData.json');


// 1. LOGIN API (POST /api/auth/login) - 10 users mein se check karega
router.post('/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Please enter both email and password' });
  }

  // 10 users array mein matching user dhundhna
  const foundUser = users.find(u => u.email === email && u.password === password);

  if (foundUser) {
    return res.status(200).json({
      message: 'Login successful!',
      user: { id: foundUser.id, name: foundUser.name, email: foundUser.email }
    });
  } else {
    return res.status(401).json({ message: 'Invalid email or password' });
  }
});

// 2. GET ALL 10 USERS API (GET /api/auth/users)
router.get('/users', (req, res) => {
  // Password chhupakar sirf id, name, email bhejenge
  const safeUsers = users.map(({ id, name, email }) => ({ id, name, email }));
  res.status(200).json(safeUsers);
});

module.exports = router;
