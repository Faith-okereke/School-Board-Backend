const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const cors = require('cors');

dotenv.config();
const app = express();
app.use(express.json());
app.use(cors({
  origin: 'http://localhost:5173', // Frontend URL (Vite default port)
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  credentials: true // If you need cookies or auth headers
}));

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.log(err));

// Routes
app.use('/api/announcements', require('./routes/announcements'));
app.use('/api/events', require('./routes/events'));
app.use('/api/auth', require('./routes/auth'));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
const Event = require('./models/Event');

mongoose.connection.once('open', async () => {
  console.log('MongoDB connected');
  const sampleEvent = new Event({
    title: 'Welcome Event',
    startDate: new Date('2025-08-18T10:00:00Z'),
    description: 'First event for students',
    location: 'Hall A',
  });
  await sampleEvent.save();
  console.log('Sample event added');
});