const express = require('express');
const cors = require('cors');

const app = express();

// Middleware: Lets your server read JSON data sent from the frontend
app.use(express.json());
app.use(cors());

// Dummy user data (Later, you will replace this with MongoDB!)
const dummyUser = {
  email: 'madhura@example.com',
  password: 'password123'
};
app.get('/',(req, res) => {
  res.send('Backend server is running properly!');
});


// LOGIN API ROUTE (POST request)
app.post('/api/login', (req, res) => {
  // 1. Get email and password from the request body
  const { email, password } = req.body;

  // 2. Check if both fields were sent
  if (!email || !password) {
    return res.status(400).json({ message: 'Please enter both email and password' });
  }

  // 3. Check if email and password match
  if (email === dummyUser.email && password === dummyUser.password) {
    return res.status(200).json({ 
      message: 'Login successful!',
      user: { email: dummyUser.email }
    });
  } else {
    return res.status(401).json({ message: 'Invalid email or password' });
  }
});

// Start the server
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});