export const updateTask = async (req, res) => {
  const { status } = req.body;
  const updates = { ...req.body };

  // Timer logic based on status transition
  if (status === 'In Progress') {
    updates.startedAt = new Date();
  } else if (status === 'Completed') {
    updates.completedAt = new Date();
  }

  const task = await Task.findByIdAndUpdate(req.params.id, updates, { new: true });
  res.json(task);
};