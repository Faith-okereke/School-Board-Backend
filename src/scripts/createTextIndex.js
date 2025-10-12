require('dotenv').config();
const mongoose = require('mongoose');
const Announcement = require('../models/Announcement');

async function createTextIndex() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    await Announcement.collection.createIndex({ title: 'text', content: 'text' });
    console.log('Text index created successfully');
  } catch (err) {
    console.error('Error creating text index:', err);
  } finally {
    await mongoose.connection.close();
    process.exit();
  }
}

createTextIndex();