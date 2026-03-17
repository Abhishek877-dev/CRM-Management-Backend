import mongoose from 'mongoose';

const attendanceSchema = new mongoose.Schema({
  employeeId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Employee', 
    required: true 
  },
  date: { 
    type: String, // Store as YYYY-MM-DD for easy searching
    required: true 
  },
  clockIn: { 
    type: String // Store as HH:MM:SS
  },
  clockOut: { 
    type: String 
  },
  status: { 
    type: String, 
    enum: ['Present', 'Absent', 'Late', 'Leave'], 
    default: 'Present' 
  }
}, { timestamps: true });

export default mongoose.model('Attendance', attendanceSchema);