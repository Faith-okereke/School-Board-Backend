const mongoose = require('mongoose');
const User = require('../models/User');
require('dotenv').config();

async function updateUsers() {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        // Update users with missing or empty name fields
        const result = await User.updateMany(
            { name: { $in: [null, undefined, ''] } },
            { $set: { name: 'Unknown' } }
        );

        console.log('Update result:', result);
        console.log(`Matched ${result.matchedCount} users, modified ${result.modifiedCount} users`);

        // Optional: Verify updated users
        const updatedUsers = await User.find({ name: 'Unknown' }).select('email name');
        console.log('Users with name "Unknown":', updatedUsers);

        // Close the database connection
        await mongoose.connection.close();
        console.log('Database connection closed');
    } catch (err) {
        console.error('Error updating users:', err);
    }
}

// Run the script
updateUsers();