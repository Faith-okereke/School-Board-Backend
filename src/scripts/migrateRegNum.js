// src/scripts/migrateRegNum.js
require('dotenv').config(); // Load .env file
const mongoose = require("mongoose");
const User = require("../models/User"); // Import the pre-defined model

async function migrateRegNum() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("Connected to MongoDB, starting migration...");

        // Fetch users with regNumber: null, ensuring all fields are included
        const users = await User.find({ regNumber: null }).lean().exec();
        console.log("Found users to migrate:", users.length);

        for (const user of users) {
            // Log current state to debug
            console.log(`Processing user ${user._id}:`, user);

            // Create a new document with all original fields and update regNumber
            const updatedUser = new User({
                _id: user._id,
                name: user.name,
                department: user.department,
                category: user.category,
                email: user.email,
                password: user.password,
                username: user.username,
                regNumber: `NO-REG-${user._id}` // Set new regNumber
            });

            // Save without full validation, only updating regNumber
            await User.findByIdAndUpdate(user._id, { regNumber: updatedUser.regNumber }, { runValidators: false });
            console.log(`Migrated user ${user._id} with regNumber ${updatedUser.regNumber}`);
        }

        console.log("Migration completed. Total migrated:", users.length);
    } catch (err) {
        console.error("Migration error:", err);
    } finally {
        await mongoose.connection.close();
        process.exit();
    }
}

migrateRegNum();