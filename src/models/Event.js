const mongoose = require('mongoose');
const eventSchema = new mongoose.Schema({
  title: { type: String, required: true }, description: { type: String, required: true }, startDate: { type: Date, required: true }, endDate: { type: Date, required: true }, location: { type: String }, // e.g., "Room 101" or "Online"  
  category: { type: String }, // e.g., "Workshop", "Meeting", "Deadline" 
  department: { type: String }, // Optional, for filtering by user.department  
  author: { type: String, required: true, default: 'Unknown' },
  isArchived: { type: Boolean, default: false },
  allDay: { type: Boolean, default: false }, // For full-day events like deadlines  
  createdAt: { type: Date, default: Date.now },
  attendees: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }]
});
// Create text index for search
eventSchema.index({ title: 'text', description: 'text' }); 
eventSchema.index({ startDate: 1, endDate: 1 });
module.exports = mongoose.model('Event', eventSchema);