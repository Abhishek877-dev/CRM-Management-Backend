import express from 'express';
import Attendance from '../models/Attendance.js';
const router = express.Router();

// 1. Clock In
router.post('/clock-in', async (req, res) => {
  try {
    const { employeeId } = req.body;
    const today = new Date().toISOString().split('T')[0];

    const existingRecord = await Attendance.findOne({ employeeId, date: today });
    if (existingRecord) {
      return res.status(400).json({ message: "Already clocked in for today" });
    }

    const newAttendance = new Attendance({
      employeeId,
      date: today,
      clockIn: new Date().toLocaleTimeString(),
      status: 'Present'
    });

    await newAttendance.save();
    res.status(201).json(newAttendance);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 2. Status Check (FIXES THE 404 ERROR)
router.get('/status/:employeeId/:date', async (req, res) => {
  try {
    const { employeeId, date } = req.params;
    const record = await Attendance.findOne({ employeeId, date });
    
    // Return the record or null if not found (don't send 404)
    res.json(record || null);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 3. Clock Out
router.put('/clock-out', async (req, res) => {
  try {
    const { employeeId } = req.body;
    const today = new Date().toISOString().split('T')[0];

    const record = await Attendance.findOneAndUpdate(
      { employeeId, date: today, clockOut: { $exists: false } },
      { clockOut: new Date().toLocaleTimeString() },
      { new: true }
    );

    if (!record) return res.status(404).json({ message: "No active clock-in found" });
    res.json(record);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
// Get attendance history for a specific employee
router.get('/history/:employeeId', async (req, res) => {
  try {
    const logs = await Attendance.find({ employeeId: req.params.employeeId })
      .sort({ date: -1 }) // Newest first
      .limit(7);
    res.json(logs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/weekly-stats/:employeeId', async (req, res) => {
  try {
    const logs = await Attendance.find({ employeeId: req.params.employeeId })
      .sort({ date: -1 })
      .limit(7);

    const totalMinutes = logs.reduce((acc, log) => {
      if (log.clockIn && log.clockOut) {
        // Simple helper to parse "10:30:00 AM" into a Date object
        const start = new Date(`2000/01/01 ${log.clockIn}`);
        const end = new Date(`2000/01/01 ${log.clockOut}`);
        return acc + (end - start) / (1000 * 60); // Difference in minutes
      }
      return acc;
    }, 0);

    const hours = Math.floor(totalMinutes / 60);
    const minutes = Math.round(totalMinutes % 60);

    res.json({ 
      totalTime: `${hours}h ${minutes}m`, 
      rawHours: (totalMinutes / 60).toFixed(1) 
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get all attendance for a specific employee in a specific month/year
router.get('/monthly/:employeeId/:month/:year', async (req, res) => {
  try {
    const { employeeId, month, year } = req.params;
    const startDate = new Date(year, month, 1);
    const endDate = new Date(year, parseInt(month) + 1, 0);

    const logs = await Attendance.find({
      employeeId,
      date: { $gte: startDate.toISOString().split('T')[0], $lte: endDate.toISOString().split('T')[0] }
    });
    res.json(logs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
export default router;