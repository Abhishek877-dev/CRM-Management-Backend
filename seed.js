import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import Employee from './models/Employee.js';

dotenv.config();

const seedAdmin = async () => {
  try {
    // 1. Connect to your MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB for seeding...");

    // ADD THIS LINE TEMPORARILY:
await Employee.deleteMany({ email: "admin@nexus.com" });

    // 2. Check if admin already exists
    const adminExists = await Employee.findOne({ email: "admin@nexus.com" });
    if (adminExists) {
      console.log("Admin user already exists. Skipping seed.");
      process.exit();
    }

    // 3. Hash the password
    const hashedPassword = await bcrypt.hash("admin123", 10);

    // 4. Create the Admin object
    const admin = new Employee({
      name: "System Admin",
      email: "admin@nexus.com",
      password: hashedPassword,
      employeeId: "EMP000",
      role: "admin",
      department: "Management",
      designation: "CTO",
      status: "Active"
    });

    // 5. Save to Database
    await admin.save();
    console.log("✅ Admin user created successfully!");
    console.log("Email: admin@nexus.com | Password: admin123");
    
    process.exit();
  } catch (error) {
    console.error("❌ Seeding failed:", error);
    process.exit(1);
  }
};

seedAdmin();