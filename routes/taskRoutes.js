import express from 'express';
import Task from '../models/Task.js';
const router = express.Router();

// 1. Get all tasks (Admin View)
router.get('/', async (req, res) => {
  try {
    const tasks = await Task.find()
      .populate('assignedTo', 'name')
      .populate('createdBy', 'name'); // Also see who created it
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 2. Get tasks for specific employee (Employee View)
router.get('/assigned/:id', async (req, res) => {
  try {
    const tasks = await Task.find({ assignedTo: req.params.id }).populate('assignedTo', 'name');
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 3. Create Task (Admin or Employee)
router.post('/', async (req, res) => {
  try {
    const task = new Task(req.body);
    const newTask = await task.save();
    res.status(201).json(newTask);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// 4. Update Task Status & Trigger Timer
router.put('/:id', async (req, res) => {
  try {
    const { status } = req.body;
    let updateData = { status };

    // Find the current task to check existing data
    const currentTask = await Task.findById(req.params.id);
    if (!currentTask) return res.status(404).json({ message: "Task not found" });

    // TIMER LOGIC:
    // If moving to In Progress and it hasn't started yet, set startedAt
    if (status === 'In Progress' && !currentTask.startedAt) {
      updateData.startedAt = new Date();
    }

    // If moving to Completed, set completedAt
    if (status === 'Completed') {
      updateData.completedAt = new Date();
    }

    // Reset timer if moved back to Pending
    if (status === 'Pending') {
      updateData.startedAt = null;
      updateData.completedAt = null;
    }

    const updatedTask = await Task.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    ).populate('assignedTo', 'name');
    
    res.json(updatedTask);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
// DELETE Task
router.delete('/:id', async (req, res) => {
  try {
    await Task.findByIdAndDelete(req.params.id);
    res.json({ message: "Task Deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// FULL UPDATE (Handles Status, Title, Timer, etc.)
router.put('/:id', async (req, res) => {
  try {
    const { status } = req.body;
    let updateData = { ...req.body };

    const task = await Task.findById(req.params.id);
    
    // Timer Logic
    if (status === 'In Progress' && !task.startedAt) {
      updateData.startedAt = new Date();
    } else if (status === 'Completed' && !task.completedAt) {
      updateData.completedAt = new Date();
    } else if (status === 'Pending') {
      updateData.startedAt = null;
      updateData.completedAt = null;
    }

    const updatedTask = await Task.findByIdAndUpdate(req.params.id, updateData, { new: true })
      .populate('assignedTo', 'name');
    res.json(updatedTask);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
export default router;