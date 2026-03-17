import express from 'express';
import Leave from '../models/Leave.js';
const router = express.Router();

// Apply for leave
router.post('/apply', async (req, res) => {
  try {
    const newLeave = new Leave(req.body);
    await newLeave.save();
    res.status(201).json(newLeave);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get personal leave history
router.get('/my-leaves/:id', async (req, res) => {
  try {
    const leaves = await Leave.find({ employeeId: req.params.id }).sort({ appliedOn: -1 });
    res.json(leaves);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
// Update leave status (Approve/Reject)
router.put('/:id', async (req, res) => {
  try {
    const { status } = req.body;
    const updatedLeave = await Leave.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    res.json(updatedLeave);
  } catch (err) {
    res.status(500).json({ message: "Failed to update leave status" });
  }
});
export default router;