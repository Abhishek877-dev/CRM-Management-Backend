import express from 'express';
import Employee from '../models/Employee.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import Leave from '../models/Leave.js';         // Check if this import exists!
import Attendance from '../models/Attendance.js';

const router = express.Router();

// 1. LOGIN ROUTE
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check if employee exists
    const employee = await Employee.findOne({ email });
    if (!employee) return res.status(400).json({ message: "Invalid Email" });

    // Check Password
    const isMatch = await bcrypt.compare(password, employee.password);
    if (!isMatch) return res.status(400).json({ message: "Invalid Password" });

    // Create Token (Secret should ideally be in .env)
    const token = jwt.sign(
      { id: employee._id, role: employee.role }, 
      'YOUR_SECRET_KEY', 
      { expiresIn: '1d' }
    );

    res.json({
      token,
      user: {
        id: employee._id,
        name: employee.name,
        role: employee.role,
        email: employee.email
      }
    });
  } catch (err) {
    res.status(500).json({ message: "Server error during login" });
  }
});

// 2. GET ALL EMPLOYEES
router.get('/', async (req, res) => {
  try {
    const employees = await Employee.find().select('-password');
    res.json(employees);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 3. GET SINGLE EMPLOYEE BY ID
router.get('/:id', async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id).select('-password');
    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }
    res.json(employee);
  } catch (err) {
    res.status(500).json({ message: "Invalid ID format or server error" });
  }
});

// 4. POST: ADD NEW EMPLOYEE
router.post('/', async (req, res) => {
  try {
    const { name, email, password, role, designation, department, phone, gender, joiningDate } = req.body;

    const existingUser = await Employee.findOne({ email });
    if (existingUser) return res.status(400).json({ message: "Email already registered" });

    // Hash the password
    const hashedPassword = await bcrypt.hash(password || "welcome123", 10);

    const newEmployee = new Employee({
      name,
      email,
      password: hashedPassword,
      role: role || 'employee',
      designation,
      department,
      phone,
      gender,
      joiningDate: joiningDate || Date.now(),
      employeeId: `EMP${Math.floor(Math.random() * 9000) + 1000}`,
      status: 'Active'
    });

    await newEmployee.save();
    res.status(201).json(newEmployee);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 5. UPDATE AN EMPLOYEE
router.put('/:id', async (req, res) => {
  try {
    const { password, ...updateData } = req.body;

    // If a new password is provided, hash it before saving
    if (password && password.trim() !== "") {
      const salt = await bcrypt.genSalt(10);
      updateData.password = await bcrypt.hash(password, salt);
    }

    const updatedEmployee = await Employee.findByIdAndUpdate(
      req.params.id,
      { $set: updateData },
      { new: true, runValidators: true }
    ).select('-password');

    if (!updatedEmployee) return res.status(404).json({ message: "Employee not found" });

    res.json(updatedEmployee);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 6. DELETE AN EMPLOYEE
router.delete('/:id', async (req, res) => {
  try {
    const employee = await Employee.findByIdAndDelete(req.params.id);
    if (!employee) return res.status(404).json({ message: "Employee not found" });
    res.json({ message: "Employee deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get all activity for Admin
router.get('/admin/all-activity', async (req, res) => {
  try {
    const totalEmployees = await Employee.countDocuments();
    const activeLeaves = await Leave.find({ status: 'Pending' }).populate('employeeId', 'name');
    const todayAttendance = await Attendance.find({ 
      date: new Date().toISOString().split('T')[0] 
    }).populate('employeeId', 'name');

    res.json({
      stats: {
        totalEmployees,
        onLeave: activeLeaves.length,
        presentToday: todayAttendance.length
      },
      recentAttendance: todayAttendance,
      pendingLeaves: activeLeaves
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;