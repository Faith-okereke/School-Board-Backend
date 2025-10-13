const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const authRoutes = require("./routes/auth");
const eventRoutes = require("./routes/events");
const announcementRoutes = require('./routes/announcements')
const cron = require('node-cron');
const Event = require('./models/Event');
const app = express();

// Update CORS to allow the deployed frontend origin
const allowedOrigins = [
  "http://localhost:5173", // For local development
  "https://school-board-frontend.vercel.app", // For deployed frontend
];

app.use(
  cors({
    origin: function (origin, callback) {
      // Allow requests with no origin (e.g., mobile apps or curl)
      if (!origin) return callback(null, true);
      if (allowedOrigins.indexOf(origin) !== -1) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    credentials: true, // Allow cookies/auth headers if needed
  })
);

app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/announcements", announcementRoutes);

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB connection error:", err));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

// Run daily at midnight (WAT)
cron.schedule('0 0 * * *', async () => {
  try {
    const result = await Event.updateMany(
      { endDate: { $lt: new Date() }, isArchived: false },
      { $set: { isArchived: true } }
    );
    console.log(`Archived ${result.modifiedCount} past events`);
  } catch (err) {
    console.error('Event archiving error:', err);
  }
}, {
  timezone: 'Africa/Lagos'
});