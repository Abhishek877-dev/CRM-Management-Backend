import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema({
  title: { 
    type: String, 
    required: true,
    trim: true 
  },
  description: { 
    type: String 
  },
  status: { 
    type: String, 
    enum: ['Pending', 'In Progress', 'Completed'], 
    default: 'Pending' 
  },
  priority: { 
    type: String, 
    enum: ['Low', 'Medium', 'High'], 
    default: 'Medium' 
  },
  dueDate: { 
    type: Date 
  },
  // --- TIMER FIELDS ---
  startedAt: { 
    type: Date 
  }, // Captured when status moves to 'In Progress'
  completedAt: { 
    type: Date 
  }, // Captured when status moves to 'Completed'
  
  // --- RELATIONSHIPS ---
  assignedTo: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Employee',
    required: true 
  },
  createdBy: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Employee',
    required: true 
  },
}, { 
  timestamps: true,
  // This allows us to include calculated fields when sending JSON to frontend
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual field to calculate duration on the fly (optional but handy)
taskSchema.virtual('durationMinutes').get(function() {
  if (this.startedAt && this.completedAt) {
    const diffInMs = this.completedAt - this.startedAt;
    return Math.round(diffInMs / 60000); // Returns total minutes
  }
  return null;
});

export default mongoose.model('Task', taskSchema);