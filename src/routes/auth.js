const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

router.post('/login', async (req, res) => {
  console.log("Received body:", req.body);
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

    const payload = { user: { id: user.id } };
    jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1h' }, (err, token) => {
      if (err) {
        console.error('JWT signing error:', err);
        throw err;
      }
      res.json({ token });
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ msg: 'Server error' });
  }
});

router.post('/register', async (req, res) => {
  console.log("Received body:", req.body);
  if (!req.body) {
    console.log('No request body received');
    return res.status(400).json({ msg: 'Request body is missing' });
  }

  const { name, department, category, regNumber, email, password } = req.body;
  try {

    const trimmedName = name?.trim();
    const trimmedDepartment = department?.trim();
    const trimmedCategory = category?.trim();
    const trimmedEmail = email?.trim();
    const trimmedPassword = password?.trim();
    const trimmedRegNumber = regNumber?.trim();

    if (!trimmedName || !trimmedDepartment || !trimmedCategory || !trimmedEmail || !trimmedPassword) {
      console.log('Missing or empty fields:', { name, department, category, regNumber, email, password });
      return res.status(400).json({ msg: 'All fields are required' });
    }

    const validCategories = ["student", "Admin - Lecturer"];
    if (!validCategories.includes(trimmedCategory)) {
      return res.status(400).json({ msg: 'Invalid category' });
    }

    if (trimmedCategory === "student" && !trimmedRegNumber) {
      console.log('Missing regNumber for student:', { category, regNumber });
      return res.status(400).json({ msg: 'Registration number is required for students' });
    }

    let user = await User.findOne({ email: trimmedEmail });
    if (user) return res.status(400).json({ msg: 'Email already exists' });

    if (trimmedRegNumber) {
      user = await User.findOne({ regNumber: trimmedRegNumber });
      if (user) return res.status(400).json({ msg: 'Registration number already exists' });
    }

    // Create user
    user = new User({
      name: trimmedName,
      department: trimmedDepartment,
      category: trimmedCategory,
      regNumber: trimmedRegNumber || undefined, // Only set if provided
      email: trimmedEmail,
      password: await bcrypt.hash(trimmedPassword, 10),
    });
    await user.save();
    res.status(200).json({
      msg: 'User registered successfully',
      user: { name: trimmedName, department: trimmedDepartment, category: trimmedCategory, regNumber: trimmedRegNumber, email: trimmedEmail },
    });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ msg: 'Server error' });
  }
});

router.get("/profile", async (req, res) => {
  try {
    // Extract token from Authorization header
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ msg: "No token provided or invalid format" });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET); // Verify token

    // Find user without password
    const user = await User.findById(decoded.user.id).select("-password");
    if (!user) {
      return res.status(404).json({ msg: "User not found" });
    }

    res.json(user); // Return user data
  } catch (err) {
    console.error("Profile error:", err);
    if (err.name === "JsonWebTokenError") {
      return res.status(401).json({ msg: "Invalid token" });
    }
    res.status(500).json({ msg: "Server error" });
  }
});
module.exports = router;
