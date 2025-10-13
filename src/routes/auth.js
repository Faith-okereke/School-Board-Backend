const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

router.post('/login', async (req, res) => {
  if (!req.body) {
    console.log('No request body received');
    return res.status(400).json({ msg: 'Request body is missing' });
  }

  const { email, password } = req.body;
  try {
    if (!email || !password) {
      console.log('Missing fields:', { email, password });
      return res.status(400).json({ msg: 'Email and password are required' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      console.log('User not found for email:', email);
      return res.status(400).json({ msg: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      console.log('Password mismatch for email:', email);
      return res.status(400).json({ msg: 'Invalid credentials' });
    }

    // Ensure name exists, provide fallback if missing
    const userName = user.name || 'Unknown';
    const payload = { user: { id: user._id, name: userName } };
    jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1h' }, (err, token) => {
      if (err) {
        console.error('JWT signing error:', err);
        throw err;
      }
      console.log('Generated token payload:', payload); // Debug
      res.json({ token });
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ msg: 'Server error' });
  }
});


router.post('/register', async (req, res) => {
  if (!req.body) return res.status(400).json({ msg: 'Request body is missing' });

  const { name, department, category, regNumber, email, password } = req.body;
  const cleanRegNumber = regNumber?.trim();

  try {
    // Validate required fields
    if (!name || !department || !category || !email || !password) {
      console.log('Missing fields:', { name, department, category, cleanRegNumber, email, password });
      return res.status(400).json({ msg: 'All fields are required' });
    }

    // Validate regNumber for Students
    if (category === 'Student' && !cleanRegNumber) {
      return res.status(400).json({ msg: 'Registration number is required for students' });
    }

    // Check if email already exists
    const existingEmail = await User.findOne({ email });
    if (existingEmail) return res.status(400).json({ msg: 'Email already exists' });

    // Check if regNumber already exists (for Students only, as Admin regNumber is generated)
    if (category === 'Student' && cleanRegNumber) {
      const existingRegNumber = await User.findOne({ regNumber: cleanRegNumber });
      if (existingRegNumber) {
        return res.status(400).json({ msg: 'Registration number already exists' });
      }
    }

    // Create user data object
    const userData = {
      name,
      department,
      category,
      email,
      password: await bcrypt.hash(password, 10),
    };

    // Include regNumber for Students
    if (category === 'Student' && cleanRegNumber) {
      userData.regNumber = cleanRegNumber;
    }
    // For Admins, regNumber will be set by the schema's default or pre-save hook

    const user = new User(userData);
    await user.save();

    const payload = { user: { id: user._id, name: user.name } };
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1h' });

    res.status(200).json({
      msg: 'User registered successfully',
      token,
      user: { name, department, category, regNumber: user.regNumber || 'N/A', email },
    });
  } catch (err) {
    console.error('Register error:', err);
    if (err.code === 11000) {
      const field = Object.keys(err.keyValue)[0];
      return res.status(400).json({ msg: `Duplicate ${field} error`, error: err.errmsg });
    }
    res.status(500).json({ msg: 'Server error', error: err.message });
  }
});


router.get("/profile", async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ msg: "No token provided or invalid format" });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.user.id).select("-password");
    if (!user) {
      return res.status(404).json({ msg: "User not found" });
    }

    res.json(user);
  } catch (err) {
    console.error("Profile error:", err);
    if (err.name === "JsonWebTokenError") {
      return res.status(401).json({ msg: "Invalid token" });
    }
    res.status(500).json({ msg: "Server error" });
  }
});

module.exports = router;