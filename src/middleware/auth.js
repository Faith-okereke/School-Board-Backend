const jwt = require('jsonwebtoken');
require('dotenv').config();

module.exports = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  if (!token) {
    return res.status(401).json({ msg: 'No token, authorization denied' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (!decoded || typeof decoded !== 'object') {
      throw new Error('Invalid token payload');
    }

    req.user = decoded.user || decoded;
    // Provide a fallback for missing name
    req.user.name = req.user.name || 'Unknown';
    
    console.log('Authenticated user:', req.user); // Debug log
    next();
  } catch (err) {
    console.error('Authentication error:', { message: err.message, stack: err.stack });
    res.status(401).json({ msg: 'Token is not valid', error: err.message });
  }
};