// scripts/migrateUsers.js
const mongoose = require("mongoose");

async function migrateUsers() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const User = mongoose.model("User");
    const users = await User.find({ $or: [{ username: null }, { username: { $exists: false } }] });
    for (const user of users) {
      user.username = user.email; // Use email as a fallback
      await user.save();
      console.log(`Migrated user ${user._id} with username ${user.username}`);
    }
    console.log("Migrated", users.length, "users");
  } catch (err) {
    console.error("Migration error:", err);
  } finally {
    await mongoose.connection.close();
    process.exit();
  }
}

migrateUsers();