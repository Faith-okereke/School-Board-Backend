const mongoose = require('mongoose');

const announcementSchema = new mongoose.Schema({
  title: { type: String, required: true },
  content: { type: String, required: true },
  date: { type: Date, default: Date.now },
  isArchived: { type: Boolean, default: false },
  // Add fields like timetable/results if needed
});

module.exports = mongoose.model('Announcement', announcementSchema);