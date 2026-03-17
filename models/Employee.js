import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const employeeSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: true 
  },
  email: { 
    type: String, 
    required: true, 
    unique: true 
  },
  password: { 
    type: String, 
    required: true 
  },
  employeeId: { 
    type: String, 
    required: true, 
    unique: true,
    trim: true
  },
  role: { 
    type: String, 
    enum: ['admin', 'employee', 'manager'], 
    default: 'employee' 
  },
  department: { 
    type: String, 
    required: true 
  },
  designation: { 
    type: String,
    required: true
  },
  phone: { 
    type: String, 
    required: true 
  },
  gender: { 
    type: String, 
    enum: ['Male', 'Female', 'Other'], 
    required: true 
  },
  joiningDate: { 
    type: Date, 
    required: true 
  },
  status: { 
    type: String, 
    enum: ['Active', 'Inactive'], 
    default: 'Active' 
  },
  // Add these to your employeeSchema in models/Employee.js
lastSeen: { 
  type: Date, 
  default: Date.now 
},
isOnline: { 
  type: Boolean, 
  default: false 
}
}, { timestamps: true });

// --- PASSWORD HASHING MIDDLEWARE ---
employeeSchema.pre('save', async function () {
  // 'this' refers to the employee document
  if (!this.isModified('password')) return;

  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    // In async middleware, you don't need to call next()
  } catch (err) {
    throw new Error(err);
  }
});

export default mongoose.model('Employee', employeeSchema);