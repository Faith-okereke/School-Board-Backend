const jwt = require('jsonwebtoken');
require('dotenv').config();

module.exports = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  if (!token) {
    return res.status(401).json({ msg: 'No token, authorization denied' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    // Assume decoded is an object like { id, name, ... } or { user: { id, name, ... } }
    if (!decoded || typeof decoded !== 'object') {
      throw new Error('Invalid token payload');
    }

    // Handle nested user object or flat structure
    req.user = decoded.user || decoded; // Use decoded.user if nested, otherwise the whole decoded object
    if (!req.user.name) {
      throw new Error('Token missing required field: name');
    }

    console.log('Authenticated user:', req.user); // Debug log
    next();
  } catch (err) {
    console.error('Authentication error:', { message: err.message, stack: err.stack });
    res.status(401).json({ msg: 'Token is not valid', error: err.message });
  }
};