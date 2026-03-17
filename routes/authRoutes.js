import express from 'express';
import bcrypt from 'bcryptjs';
import { login } from '../controllers/authController.js';
import { verifyToken } from '../middleware/verifyToken.js';
import { isAdmin } from '../middleware/authMiddleware.js';
import Employee from '../models/Employee.js'; 

const router = express.Router();

// Route: /api/auth/login
router.post('/login', login);

// REGISTER ROUTE - Protected: Only logged-in Admins can create users
router.post('/register', verifyToken, isAdmin, async (req, res) => {
  // 1. Destructure employeeId along with other fields from the frontend
  const { 
    name, 
    email, 
    password, 
    role, 
    designation, 
    department, 
    phone, 
    joiningDate, 
    gender, 
    employeeId 
  } = req.body;

  try {
    // 2. Check if Email already exists
    let userExists = await Employee.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: "Employee already registered with this email" });
    }

    // 3. Check if Manual Employee ID already exists (Validation check)
    if (employeeId) {
      const idExists = await Employee.findOne({ employeeId });
      if (idExists) {
        return res.status(400).json({ message: "This Employee ID is already in use. Please use a unique ID." });
      }
    } else {
        return res.status(400).json({ message: "Employee ID is required." });
    }

    // 4. Create new employee
    // Note: Ensure your Employee Model handles password hashing in a .pre('save') hook
    const newUser = new Employee({
      name,
      email,
      password, 
      role,
      designation,
      department,
      phone,
      joiningDate,
      gender,
      employeeId // Manually added ID
    });

    await newUser.save();

    res.status(201).json({ 
      message: `Employee ${name} (ID: ${employeeId}) registered successfully!` 
    });

  } catch (err) {
    console.error("Registration Error:", err);
    res.status(500).json({ message: "Registration failed: " + err.message });
  }
});

export default router;