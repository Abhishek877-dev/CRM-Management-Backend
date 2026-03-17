// import mongoose from 'mongoose';

// const messageSchema = new mongoose.Schema({
//   channel: String,
//   senderId: { 
//     type: mongoose.Schema.Types.ObjectId, 
//     ref: 'Employee', 
//     required: false, 
//     default: null 
//   },
//   senderName: String,
//   recipientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
//   text: String,
//   file: {
//     url: String,
//     name: String,
//     fileType: String,
//     size: Number,
//     isVoice: { type: Boolean, default: false },
//     duration: Number // for voice messages
//   },
//   isPrivate: { type: Boolean, default: false },
//   status: { type: String, enum: ['sent', 'delivered', 'read'], default: 'sent' },
//   timestamp: { type: Date, default: Date.now },
  
//   // Enhanced features
//   replyTo: {
//     id: mongoose.Schema.Types.ObjectId,
//     text: String,
//     sender: String
//   },
//   edited: { type: Boolean, default: false },
//   editedAt: Date,
//   pinned: { type: Boolean, default: false },
//   pinnedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
//   pinnedAt: Date,
//   isSystemMessage: { type: Boolean, default: false },
  
//   // NEW: Reactions
//   reactions: [{
//     userId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
//     emoji: String,
//     createdAt: { type: Date, default: Date.now }
//   }],
  
//   // For client-side tracking
//   tempId: String
// });

// // Indexes for performance
// messageSchema.index({ channel: 1, timestamp: -1 });
// messageSchema.index({ senderId: 1, recipientId: 1, timestamp: -1 });
// messageSchema.index({ isPrivate: 1, recipientId: 1, status: 1 });
// messageSchema.index({ pinned: 1, channel: 1 });

// export default mongoose.model('Message', messageSchema);







import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema({
  channel: String,
  senderId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Employee', 
    required: false, 
    default: null 
  },
  senderName: String,
  recipientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
  text: String,
  file: {
    url: String,
    name: String,
    fileType: String,
    size: Number,
    isVoice: { type: Boolean, default: false },
    duration: Number
  },
  isPrivate: { type: Boolean, default: false },
  status: { type: String, enum: ['sent', 'delivered', 'read'], default: 'sent' },
  timestamp: { type: Date, default: Date.now },
  
  replyTo: {
    id: mongoose.Schema.Types.ObjectId,
    text: String,
    sender: String
  },
  edited: { type: Boolean, default: false },
  editedAt: Date,
  pinned: { type: Boolean, default: false },
  pinnedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
  pinnedAt: Date,
  isSystemMessage: { type: Boolean, default: false },
  
  reactions: [{
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
    emoji: String,
    createdAt: { type: Date, default: Date.now }
  }],
  
  tempId: String
});

messageSchema.index({ channel: 1, timestamp: -1 });
messageSchema.index({ senderId: 1, recipientId: 1, timestamp: -1 });
messageSchema.index({ isPrivate: 1, recipientId: 1, status: 1 });
messageSchema.index({ pinned: 1, channel: 1 });

export default mongoose.model('Message', messageSchema);