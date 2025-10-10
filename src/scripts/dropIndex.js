require('dotenv').config();
const mongoose = require("mongoose");

mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    const collection = mongoose.connection.db.collection("users");
    await collection.dropIndex("username_1");
    console.log("Dropped username_1 index");
    process.exit(0);
  })
  .catch(err => {
    console.error("Error dropping index:", err);
    process.exit(1);
  });
  