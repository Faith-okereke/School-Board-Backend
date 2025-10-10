const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  department: { type: String, required: true },
  category: { type: String, enum: ['Student', 'Admin'], required: true },
  regNumber: {
    type: String,
    unique: true,
    required: function () {
      return this.category === "student";
    },
  },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  username: {
    type: String,
    unique: true,
    default: function () {
      return this.email; // Use email as a unique username by default
    }
  },
});

module.exports = mongoose.model('User', userSchema);