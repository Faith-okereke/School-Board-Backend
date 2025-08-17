const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  startDate: { type: Date, required: true },
  endDate: { type: Date },
  location: { type: String },
  isArchived: { type: Boolean, default: false },
});

module.exports = mongoose.model('Event', eventSchema);