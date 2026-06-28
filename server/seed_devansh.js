require("dotenv").config();
const mongoose = require("mongoose");
const User = require("./src/models/User");

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI || "mongodb://localhost:27017/Sentialops");
    console.log("DB connected successfully.");

    const existing = await User.findOne({ email: "devansh@example.com" });
    if (existing) {
      console.log("User devansh@example.com already exists. Updating password to password123 and role to Admin...");
      existing.password = "password123";
      existing.role = "Admin";
      await existing.save();
      console.log("User updated successfully!");
    } else {
      await User.create({
        name: "Devansh",
        email: "devansh@example.com",
        password: "password123",
        role: "Admin"
      });
      console.log("User devansh@example.com created successfully!");
    }
  } catch (err) {
    console.error(err);
  } finally {
    await mongoose.disconnect();
    console.log("DB disconnected.");
  }
}

seed();
