// // import express from "express";
// // import cors from "cors";
// // import dotenv from "dotenv";
// // import mongoose from "mongoose";
// // import http from "http";
// // import { Server } from "socket.io";
// // import multer from "multer";
// // import path from "path";
// // import fs from "fs";

// // // Route & Model Imports
// // import employeeRoutes from './routes/employeeRoutes.js';
// // import attendanceRoutes from './routes/attendanceRoutes.js';
// // import taskRoutes from './routes/taskRoutes.js';
// // import authRoutes from './routes/authRoutes.js';
// // import User from './models/Employee.js';
// // import Message from './models/Message.js';
// // import Group from './models/Group.js';

// // dotenv.config();
// // const app = express();
// // const server = http.createServer(app);

// // // CORS Configuration
// // const allowedOrigins = ["http://localhost:5173", "http://localhost:5174", "http://localhost:3000"];

// // const io = new Server(server, {
// //   cors: { 
// //     origin: allowedOrigins, 
// //     credentials: true,
// //     methods: ["GET", "POST", "PUT", "DELETE"]
// //   },
// //   // Add ping timeout for better connection handling
// //   pingTimeout: 60000,
// //   pingInterval: 25000
// // });

// // // --- FILE STORAGE ---
// // const uploadDir = 'uploads';
// // if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

// // const storage = multer.diskStorage({
// //   destination: (req, file, cb) => cb(null, 'uploads/'),
// //   filename: (req, file, cb) => {
// //     const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
// //     cb(null, uniqueSuffix + '-' + file.originalname);
// //   }
// // });

// // const upload = multer({ 
// //   storage,
// //   limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
// //   fileFilter: (req, file, cb) => {
// //     const allowedTypes = /jpeg|jpg|png|gif|pdf|doc|docx|txt|webm|mp3|mp4/;
// //     const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
// //     const mimetype = allowedTypes.test(file.mimetype);
    
// //     if (mimetype && extname) {
// //       return cb(null, true);
// //     } else {
// //       cb(new Error('File type not supported'));
// //     }
// //   }
// // });

// // // --- MIDDLEWARE ---
// // app.use(cors({ 
// //   origin: allowedOrigins, 
// //   credentials: true 
// // }));
// // app.use(express.json());
// // app.use('/uploads', express.static('uploads'));

// // // Error handling middleware for multer
// // app.use((err, req, res, next) => {
// //   if (err instanceof multer.MulterError) {
// //     if (err.code === 'LIMIT_FILE_SIZE') {
// //       return res.status(400).json({ message: 'File size too large (max 10MB)' });
// //     }
// //   }
// //   next(err);
// // });

// // // --- SOCKET.IO CONNECTION MANAGEMENT ---
// // const connectedUsers = new Map(); // userId -> socketId

// // io.on("connection", (socket) => {
// //   console.log("Socket connected:", socket.id);

// //   // Identify user and setup rooms
// //   socket.on("identify", async (userId) => {
// //     try {
// //       if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
// //         socket.emit("error", { message: "Invalid user ID" });
// //         return;
// //       }

// //       // Store mapping
// //       connectedUsers.set(userId, socket.id);
// //       socket.userId = userId;

// //       // Join personal room
// //       socket.join(userId);

// //       // Update user status
// //       await User.findByIdAndUpdate(userId, { 
// //         isOnline: true, 
// //         lastSeen: new Date() 
// //       });

// //       // Broadcast status change
// //       io.emit("user_status_change", { 
// //         userId, 
// //         isOnline: true,
// //         lastSeen: new Date()
// //       });

// //       // Join all group rooms
// //       const userGroups = await Group.find({ members: userId });
// //       userGroups.forEach(g => {
// //         socket.join(g._id.toString());
// //         console.log(`User ${userId} joined group room: ${g._id}`);
// //       });

// //       // Send confirmation
// //       socket.emit("identified", { success: true, groups: userGroups.map(g => g._id) });

// //     } catch (err) {
// //       console.error("Identify error:", err);
// //       socket.emit("error", { message: "Failed to identify user" });
// //     }
// //   });

// //   // Handle reconnection - rejoin rooms
// //   socket.on("rejoin_rooms", async (userId) => {
// //     try {
// //       const groups = await Group.find({ members: userId });
// //       groups.forEach(g => socket.join(g._id.toString()));
// //       socket.emit("rooms_rejoined", { count: groups.length });
// //     } catch (err) {
// //       console.error("Rejoin rooms error:", err);
// //     }
// //   });

// //   // Join specific channel
// //   socket.on("join_channel", (channelId) => {
// //     socket.join(channelId);
// //     console.log(`Socket ${socket.id} joined channel: ${channelId}`);
// //   });

// //   // Leave channel
// //   socket.on("leave_channel", (channelId) => {
// //     socket.leave(channelId);
// //     console.log(`Socket ${socket.id} left channel: ${channelId}`);
// //   });

// //   // Send message with transaction-like handling
// //   socket.on("send_message", async (data) => {
// //     try {
// //       // Validation
// //       if (!data.text?.trim() && !data.file?.url) {
// //         socket.emit("error", { message: "Message cannot be empty" });
// //         return;
// //       }

// //       const messageData = {
// //         channel: data.channel,
// //         senderId: data.senderId,
// //         senderName: data.sender,
// //         senderRole: data.senderRole,
// //         recipientId: data.isPrivate ? data.recipientId : null,
// //         text: data.text?.trim() || '',
// //         file: data.file || null,
// //         isPrivate: data.isPrivate || false,
// //         status: 'sent',
// //         timestamp: new Date(),
// //         replyTo: data.replyTo || null,
// //         tempId: data.tempId // Track client temp ID
// //       };

// //       const newMessage = new Message(messageData);
// //       const savedMsg = await newMessage.save();

// //       // Populate sender info for broadcast
// //       const populatedMsg = await Message.findById(savedMsg._id)
// //         .populate('senderId', 'name role')
// //         .lean();

// //       const target = data.isPrivate ? data.recipientId : data.channel;
      
// //       // Emit to target room
// //       io.to(target).emit("receive_message", populatedMsg);
      
// //       // Also emit to sender for confirmation (if not already in room)
// //       if (data.isPrivate) {
// //         io.to(data.senderId).emit("receive_message", populatedMsg);
// //       }

// //       // Simulate delivery receipt after short delay
// //       setTimeout(() => {
// //         Message.findByIdAndUpdate(savedMsg._id, { status: 'delivered' }).exec();
// //         io.to(data.senderId).emit("message_delivered", {
// //           messageId: savedMsg._id,
// //           tempId: data.tempId,
// //           status: 'delivered'
// //         });
// //       }, 500);

// //     } catch (err) {
// //       console.error("Error saving message:", err);
// //       socket.emit("error", { message: "Failed to send message", tempId: data.tempId });
// //     }
// //   });

// //   // Bulk messaging
// //   socket.on("send_bulk_message", async (data) => {
// //     try {
// //       if (!data.recipients || !Array.isArray(data.recipients) || data.recipients.length === 0) {
// //         socket.emit("error", { message: "No recipients specified" });
// //         return;
// //       }

// //       const messagesToSave = data.recipients.map(recipientId => ({
// //         text: data.text,
// //         senderId: data.senderId,
// //         senderName: data.sender,
// //         recipientId: recipientId,
// //         isPrivate: true,
// //         status: 'sent',
// //         timestamp: new Date()
// //       }));

// //       const savedMessages = await Message.insertMany(messagesToSave);
      
// //       savedMessages.forEach(msg => {
// //         io.to(msg.recipientId.toString()).emit("receive_message", msg);
// //         io.to(data.senderId).emit("receive_message", msg);
// //       });

// //       socket.emit("bulk_sent", { count: savedMessages.length });

// //     } catch (err) {
// //       console.error("Bulk save error:", err);
// //       socket.emit("error", { message: "Failed to send bulk messages" });
// //     }
// //   });

// //   // Typing indicator with debounce protection
// //   socket.on("typing", ({ chatId, userId, isTyping }) => {
// //     if (!chatId || !userId) return;
// //     socket.to(chatId).emit("typing", { userId, isTyping, chatId });
// //   });

// //   // Edit message
// //   socket.on("edit_message", async ({ messageId, newText, chatId }) => {
// //     try {
// //       if (!mongoose.Types.ObjectId.isValid(messageId)) {
// //         socket.emit("error", { message: "Invalid message ID" });
// //         return;
// //       }

// //       const message = await Message.findById(messageId);
// //       if (!message) {
// //         socket.emit("error", { message: "Message not found" });
// //         return;
// //       }

// //       // Verify sender
// //       if (message.senderId.toString() !== socket.userId) {
// //         socket.emit("error", { message: "Unauthorized to edit this message" });
// //         return;
// //       }

// //       await Message.findByIdAndUpdate(messageId, { 
// //         text: newText, 
// //         edited: true,
// //         editedAt: new Date()
// //       });

// //       io.to(chatId).emit("message_edited", { 
// //         messageId, 
// //         newText,
// //         editedAt: new Date()
// //       });

// //     } catch (err) {
// //       console.error("Edit message error:", err);
// //       socket.emit("error", { message: "Failed to edit message" });
// //     }
// //   });

// //   // Delete message
// //   socket.on("delete_message", async ({ messageId, chatId }) => {
// //     try {
// //       if (!mongoose.Types.ObjectId.isValid(messageId)) return;

// //       const message = await Message.findById(messageId);
// //       if (!message) return;

// //       // Verify sender or admin
// //       const user = await User.findById(socket.userId);
// //       if (message.senderId.toString() !== socket.userId && user?.role !== 'admin') {
// //         socket.emit("error", { message: "Unauthorized to delete this message" });
// //         return;
// //       }

// //       await Message.findByIdAndDelete(messageId);
// //       io.to(chatId).emit("message_deleted", { messageId });

// //     } catch (err) {
// //       console.error("Delete message error:", err);
// //       socket.emit("error", { message: "Failed to delete message" });
// //     }
// //   });

// //   // Pin message
// //   socket.on("pin_message", async ({ messageId, chatId, pinnedBy }) => {
// //     try {
// //       if (!mongoose.Types.ObjectId.isValid(messageId)) return;

// //       // Check pin limit (max 3 per chat)
// //       const pinCount = await Message.countDocuments({ channel: chatId, pinned: true });
// //       if (pinCount >= 3) {
// //         socket.emit("error", { message: "Maximum 3 pinned messages allowed" });
// //         return;
// //       }

// //       await Message.findByIdAndUpdate(messageId, { 
// //         pinned: true, 
// //         pinnedBy, 
// //         pinnedAt: new Date() 
// //       });

// //       io.to(chatId).emit("message_pinned", { messageId, pinnedBy });

// //     } catch (err) {
// //       console.error("Pin message error:", err);
// //       socket.emit("error", { message: "Failed to pin message" });
// //     }
// //   });

// //   // Unpin message
// //   socket.on("unpin_message", async ({ messageId, chatId }) => {
// //     try {
// //       if (!mongoose.Types.ObjectId.isValid(messageId)) return;

// //       await Message.findByIdAndUpdate(messageId, { 
// //         pinned: false, 
// //         $unset: { pinnedBy: 1, pinnedAt: 1 } 
// //       });

// //       io.to(chatId).emit("message_unpinned", { messageId });

// //     } catch (err) {
// //       console.error("Unpin message error:", err);
// //       socket.emit("error", { message: "Failed to unpin message" });
// //     }
// //   });

// //   // Add reaction
// //   socket.on("add_reaction", async ({ messageId, userId, emoji, chatId }) => {
// //     try {
// //       await Message.findByIdAndUpdate(messageId, {
// //         $addToSet: { reactions: { userId, emoji } }
// //       });
// //       io.to(chatId).emit("reaction_added", { messageId, userId, emoji });
// //     } catch (err) {
// //       console.error("Add reaction error:", err);
// //     }
// //   });

// //   // Remove reaction
// //   socket.on("remove_reaction", async ({ messageId, userId, chatId }) => {
// //     try {
// //       await Message.findByIdAndUpdate(messageId, {
// //         $pull: { reactions: { userId } }
// //       });
// //       io.to(chatId).emit("reaction_removed", { messageId, userId });
// //     } catch (err) {
// //       console.error("Remove reaction error:", err);
// //     }
// //   });

// //   // Mark as delivered
// //   socket.on("message_delivered", async (data) => {
// //     try {
// //       if (!data.messageId || !mongoose.Types.ObjectId.isValid(data.messageId)) return;
      
// //       await Message.findByIdAndUpdate(data.messageId, { status: 'delivered' });
// //       io.to(data.senderId).emit("message_delivered", {
// //         messageId: data.messageId,
// //         status: 'delivered'
// //       });
// //     } catch (err) {
// //       console.error("Delivered receipt error:", err);
// //     }
// //   });

// //   // Mark as read
// //   socket.on("message_read", async (data) => {
// //     try {
// //       if (!data.messageId || !mongoose.Types.ObjectId.isValid(data.messageId)) return;

// //       await Message.findByIdAndUpdate(data.messageId, { status: 'read' });

// //       io.to(data.senderId).emit("message_read", {
// //         messageId: data.messageId,
// //         readerId: data.readerId,
// //         chatId: data.chatId,
// //         isPrivate: data.isPrivate
// //       });

// //       io.to(data.senderId).emit("message_status_update", {
// //         messageId: data.messageId,
// //         status: 'read'
// //       });

// //     } catch (err) {
// //       console.error("Read receipt error:", err);
// //     }
// //   });

// //   // Mark all messages as read in chat
// //   socket.on("mark_all_read", async ({ chatId, userId, isPrivate }) => {
// //     try {
// //       let query = {};
// //       if (isPrivate) {
// //         query = { 
// //           isPrivate: true, 
// //           senderId: chatId, 
// //           recipientId: userId,
// //           status: { $ne: 'read' }
// //         };
// //       } else {
// //         query = {
// //           channel: chatId,
// //           senderId: { $ne: userId },
// //           status: { $ne: 'read' }
// //         };
// //       }

// //       await Message.updateMany(query, { status: 'read' });
      
// //       io.to(userId).emit("messages_read", { chatId });
      
// //       // Notify senders
// //       const messages = await Message.find(query);
// //       messages.forEach(msg => {
// //         io.to(msg.senderId.toString()).emit("message_read", {
// //           messageId: msg._id,
// //           readerId: userId,
// //           chatId
// //         });
// //       });

// //     } catch (err) {
// //       console.error("Mark all read error:", err);
// //     }
// //   });

// //   // Handle disconnection
// //   socket.on("disconnect", async (reason) => {
// //     console.log("User disconnected:", socket.id, "Reason:", reason);
    
// //     if (socket.userId) {
// //       connectedUsers.delete(socket.userId);
// //       const lastSeen = new Date();
      
// //       try {
// //         await User.findByIdAndUpdate(socket.userId, { 
// //           isOnline: false, 
// //           lastSeen 
// //         });
        
// //         io.emit("user_status_change", {
// //           userId: socket.userId,
// //           isOnline: false,
// //           lastSeen
// //         });
// //       } catch (err) {
// //         console.error("Disconnect status update error:", err);
// //       }
// //     }
// //   });

// //   // Error handling
// //   socket.on("error", (err) => {
// //     console.error("Socket error:", err);
// //   });
// // });

// // // --- API ROUTES ---

// // // 1. User List
// // app.get('/api/users/list', async (req, res) => {
// //   try {
// //     const users = await User.find(
// //       {}, 
// //       'name role email _id isOnline lastSeen department'
// //     ).sort({ name: 1 });
    
// //     res.json(users);
// //   } catch (err) { 
// //     res.status(500).json({ message: err.message }); 
// //   }
// // });

// // // 2. Groups API
// // app.get('/api/groups/list/:userId', async (req, res) => {
// //   try {
// //     const { userId } = req.params;
    
// //     if (!mongoose.Types.ObjectId.isValid(userId)) {
// //       return res.status(400).json({ message: "Invalid user ID" });
// //     }

// //     const groups = await Group.find({ members: userId })
// //       .populate('members', 'name _id')
// //       .populate('createdBy', 'name')
// //       .sort({ createdAt: -1 });
      
// //     res.json(groups);
// //   } catch (err) { 
// //     res.status(500).json({ message: err.message }); 
// //   }
// // });

// // app.get('/api/groups/:groupId', async (req, res) => {
// //   try {
// //     const { groupId } = req.params;
    
// //     if (!mongoose.Types.ObjectId.isValid(groupId)) {
// //       return res.status(400).json({ message: "Invalid group ID" });
// //     }

// //     const group = await Group.findById(groupId)
// //       .populate('members', 'name _id isOnline')
// //       .populate('createdBy', 'name');
      
// //     if (!group) return res.status(404).json({ message: "Group not found" });
    
// //     res.json(group);
// //   } catch (err) { 
// //     res.status(500).json({ message: err.message }); 
// //   }
// // });

// // app.post('/api/groups/create', async (req, res) => {
// //   try {
// //     const { name, members, createdBy } = req.body;

// //     if (!name?.trim() || !members || !Array.isArray(members) || members.length === 0) {
// //       return res.status(400).json({ message: "Group name and at least one member required" });
// //     }

// //     // Validate all IDs
// //     if (!mongoose.Types.ObjectId.isValid(createdBy)) {
// //       return res.status(400).json({ message: "Invalid creator ID" });
// //     }

// //     const allMembers = Array.from(new Set([...members, createdBy]));
    
// //     const newGroup = new Group({ 
// //       name: name.trim(), 
// //       members: allMembers, 
// //       createdBy 
// //     });
    
// //     await newGroup.save();
// //     await newGroup.populate('members', 'name _id');

// //     // Notify all members
// //     allMembers.forEach(mId => {
// //       io.to(mId.toString()).emit("new_group_created", newGroup);
// //     });

// //     res.status(201).json(newGroup);
// //   } catch (err) { 
// //     res.status(500).json({ message: err.message }); 
// //   }
// // });

// // // Add members to group
// // app.put('/api/groups/:groupId/add-members', async (req, res) => {
// //   try {
// //     const { groupId } = req.params;
// //     const { newMembers, addedBy } = req.body;

// //     if (!mongoose.Types.ObjectId.isValid(groupId)) {
// //       return res.status(400).json({ message: "Invalid group ID" });
// //     }

// //     if (!newMembers || !Array.isArray(newMembers) || newMembers.length === 0) {
// //       return res.status(400).json({ message: "No members to add" });
// //     }

// //     // Validate member IDs
// //     for (const id of newMembers) {
// //       if (!mongoose.Types.ObjectId.isValid(id)) {
// //         return res.status(400).json({ message: `Invalid member ID: ${id}` });
// //       }
// //     }

// //     const group = await Group.findById(groupId);
// //     if (!group) return res.status(404).json({ message: "Group not found" });

// //     const existingMembers = group.members.map(m => m.toString());
// //     const uniqueNewMembers = newMembers.filter(mId => !existingMembers.includes(mId));

// //     if (uniqueNewMembers.length === 0) {
// //       return res.status(400).json({ message: "All members already in group" });
// //     }

// //     group.members = [...group.members, ...uniqueNewMembers];
// //     await group.save();
// //     await group.populate('members', 'name _id');

// //     // Join sockets to room
// //     uniqueNewMembers.forEach(memberId => {
// //       const memberSocketId = connectedUsers.get(memberId);
// //       if (memberSocketId) {
// //         const memberSocket = io.sockets.sockets.get(memberSocketId);
// //         if (memberSocket) memberSocket.join(groupId);
// //       }
// //       io.to(memberId).emit("added_to_group", { groupId, groupName: group.name });
// //     });

// //     // Notify existing members
// //     group.members.forEach(mId => {
// //       io.to(mId.toString()).emit("group_members_updated", {
// //         groupId: group._id,
// //         newMembers: uniqueNewMembers,
// //         allMembers: group.members,
// //         updatedBy: addedBy
// //       });
// //     });

// //     // System message
// //     const addedNames = await User.find({ _id: { $in: uniqueNewMembers } }, 'name');
// //     const systemMessage = new Message({
// //       channel: groupId,
// //       isPrivate: false,
// //       sender: "System",
// //       senderId: 'system',
// //       text: `${addedNames.map(n => n.name).join(', ')} added to the group`,
// //       isSystemMessage: true,
// //       timestamp: new Date(),
// //       status: 'sent'
// //     });
// //     await systemMessage.save();
// //     io.to(groupId).emit("receive_message", systemMessage);

// //     res.json({ message: "Members added successfully", group, addedMembers: uniqueNewMembers });
// //   } catch (err) {
// //     console.error("Add members error:", err);
// //     res.status(500).json({ message: err.message });
// //   }
// // });

// // // Remove member from group
// // app.delete('/api/groups/:groupId/remove-member', async (req, res) => {
// //   try {
// //     const { groupId } = req.params;
// //     const { memberId, removedBy } = req.query;

// //     if (!mongoose.Types.ObjectId.isValid(groupId) || !mongoose.Types.ObjectId.isValid(memberId)) {
// //       return res.status(400).json({ message: "Invalid ID format" });
// //     }

// //     const group = await Group.findById(groupId);
// //     if (!group) return res.status(404).json({ message: "Group not found" });

// //     if (group.createdBy.toString() !== removedBy) {
// //       return res.status(403).json({ message: "Only group creator can remove members" });
// //     }

// //     if (memberId === group.createdBy.toString()) {
// //       return res.status(400).json({ message: "Cannot remove group creator" });
// //     }

// //     group.members = group.members.filter(m => m.toString() !== memberId);
// //     await group.save();

// //     // Remove from socket room
// //     const memberSocketId = connectedUsers.get(memberId);
// //     if (memberSocketId) {
// //       const memberSocket = io.sockets.sockets.get(memberSocketId);
// //       if (memberSocket) memberSocket.leave(groupId);
// //     }

// //     io.to(memberId).emit("removed_from_group", {
// //       groupId: group._id,
// //       groupName: group.name
// //     });

// //     group.members.forEach(mId => {
// //       io.to(mId.toString()).emit("group_members_updated", {
// //         groupId: group._id,
// //         removedMember: memberId,
// //         allMembers: group.members,
// //         updatedBy: removedBy
// //       });
// //     });

// //     const systemMessage = new Message({
// //       channel: groupId,
// //       isPrivate: false,
// //       sender: "System",
// //       senderId: 'system',
// //       text: `A member was removed from the group`,
// //       isSystemMessage: true,
// //       timestamp: new Date(),
// //       status: 'sent'
// //     });
// //     await systemMessage.save();
// //     io.to(groupId).emit("receive_message", systemMessage);

// //     res.json({ message: "Member removed successfully", group });
// //   } catch (err) {
// //     console.error("Remove member error:", err);
// //     res.status(500).json({ message: err.message });
// //   }
// // });

// // // Leave group (for non-creators)
// // app.post('/api/groups/:groupId/leave', async (req, res) => {
// //   try {
// //     const { groupId } = req.params;
// //     const { userId } = req.body;

// //     if (!mongoose.Types.ObjectId.isValid(groupId) || !mongoose.Types.ObjectId.isValid(userId)) {
// //       return res.status(400).json({ message: "Invalid ID format" });
// //     }

// //     const group = await Group.findById(groupId);
// //     if (!group) return res.status(404).json({ message: "Group not found" });

// //     if (group.createdBy.toString() === userId) {
// //       return res.status(400).json({ message: "Creator cannot leave, delete group instead" });
// //     }

// //     group.members = group.members.filter(m => m.toString() !== userId);
// //     await group.save();

// //     // Leave socket room
// //     const userSocketId = connectedUsers.get(userId);
// //     if (userSocketId) {
// //       const userSocket = io.sockets.sockets.get(userSocketId);
// //       if (userSocket) userSocket.leave(groupId);
// //     }

// //     io.to(userId).emit("left_group", { groupId, groupName: group.name });

// //     group.members.forEach(mId => {
// //       io.to(mId.toString()).emit("group_members_updated", {
// //         groupId: group._id,
// //         leftMember: userId,
// //         allMembers: group.members
// //       });
// //     });

// //     const systemMessage = new Message({
// //       channel: groupId,
// //       isPrivate: false,
// //       sender: "System",
// //       senderId: 'system',
// //       text: `A member left the group`,
// //       isSystemMessage: true,
// //       timestamp: new Date(),
// //       status: 'sent'
// //     });
// //     await systemMessage.save();
// //     io.to(groupId).emit("receive_message", systemMessage);

// //     res.json({ message: "Left group successfully" });
// //   } catch (err) {
// //     res.status(500).json({ message: err.message });
// //   }
// // });

// // app.delete('/api/groups/:groupId', async (req, res) => {
// //   try {
// //     const { groupId } = req.params;
// //     const { userId } = req.query;

// //     if (!mongoose.Types.ObjectId.isValid(groupId)) {
// //       return res.status(400).json({ message: "Invalid group ID" });
// //     }

// //     const group = await Group.findById(groupId);
// //     if (!group) return res.status(404).json({ message: "Group not found" });

// //     if (group.createdBy.toString() !== userId) {
// //       return res.status(403).json({ message: "Not authorized to delete this group" });
// //     }

// //     // Notify all members before deletion
// //     group.members.forEach(mId => {
// //       io.to(mId.toString()).emit("group_deleted", { groupId, groupName: group.name });
// //     });

// //     await Group.findByIdAndDelete(groupId);
// //     await Message.deleteMany({ channel: groupId });

// //     res.json({ message: "Group deleted successfully" });
// //   } catch (err) {
// //     res.status(500).json({ message: err.message });
// //   }
// // });

// // // 3. Chat History with Pagination
// // app.get('/api/chat/history', async (req, res) => {
// //   try {
// //     const { type, id, userId, page = 1, limit = 50 } = req.query;
    
// //     if (!mongoose.Types.ObjectId.isValid(userId) || (type === 'private' && !mongoose.Types.ObjectId.isValid(id))) {
// //       return res.status(400).json({ message: "Invalid ID format" });
// //     }

// //     let query = {};
// //     if (type === 'private') {
// //       query = {
// //         isPrivate: true,
// //         $or: [
// //           { senderId: userId, recipientId: id },
// //           { senderId: id, recipientId: userId }
// //         ]
// //       };
// //     } else {
// //       query = { channel: id, isPrivate: false };
// //     }

// //     const skip = (parseInt(page) - 1) * parseInt(limit);
    
// //     const history = await Message.find(query)
// //       .sort({ timestamp: -1 })
// //       .skip(skip)
// //       .limit(parseInt(limit))
// //       .populate('senderId', 'name role')
// //       .lean();

// //     // Reverse to get chronological order
// //     res.json(history.reverse());
// //   } catch (err) { 
// //     res.status(500).json({ message: err.message }); 
// //   }
// // });

// // // 4. Pinned Messages
// // app.get('/api/chat/pinned/:chatId', async (req, res) => {
// //   try {
// //     const { chatId } = req.params;
    
// //     const pinned = await Message.find({
// //       channel: chatId,
// //       pinned: true
// //     })
// //     .sort({ pinnedAt: -1 })
// //     .populate('pinnedBy', 'name')
// //     .lean();
    
// //     res.json(pinned);
// //   } catch (err) {
// //     res.status(500).json({ message: err.message });
// //   }
// // });

// // app.post('/api/chat/pin', async (req, res) => {
// //   try {
// //     const { messageId, chatId, pinnedBy } = req.body;

// //     if (!mongoose.Types.ObjectId.isValid(messageId) || !mongoose.Types.ObjectId.isValid(pinnedBy)) {
// //       return res.status(400).json({ message: "Invalid ID" });
// //     }

// //     // Check limit
// //     const pinCount = await Message.countDocuments({ channel: chatId, pinned: true });
// //     if (pinCount >= 3) {
// //       return res.status(400).json({ message: "Maximum 3 pinned messages allowed" });
// //     }

// //     await Message.findByIdAndUpdate(messageId, {
// //       pinned: true,
// //       pinnedBy,
// //       pinnedAt: new Date()
// //     });

// //     io.to(chatId).emit("message_pinned", { messageId, pinnedBy });
// //     res.json({ success: true });
// //   } catch (err) {
// //     res.status(500).json({ message: err.message });
// //   }
// // });

// // app.post('/api/chat/unpin', async (req, res) => {
// //   try {
// //     const { messageId, chatId } = req.body;
    
// //     if (!mongoose.Types.ObjectId.isValid(messageId)) {
// //       return res.status(400).json({ message: "Invalid message ID" });
// //     }

// //     await Message.findByIdAndUpdate(messageId, {
// //       pinned: false,
// //       $unset: { pinnedBy: 1, pinnedAt: 1 }
// //     });

// //     io.to(chatId).emit("message_unpinned", { messageId });
// //     res.json({ success: true });
// //   } catch (err) {
// //     res.status(500).json({ message: err.message });
// //   }
// // });

// // // FIXED: Optimized Unread Counts
// // app.get('/api/chat/unread/:userId', async (req, res) => {
// //   try {
// //     const { userId } = req.params;
    
// //     if (!mongoose.Types.ObjectId.isValid(userId)) {
// //       return res.status(400).json({ message: "Invalid user ID" });
// //     }

// //     // Get all groups user is member of
// //     const userGroups = await Group.find({ members: userId }, '_id');
// //     const groupIds = userGroups.map(g => g._id.toString());

// //     // Single optimized aggregation for all unread counts
// //     const unreadCounts = await Message.aggregate([
// //       {
// //         $match: {
// //           $or: [
// //             // Private messages where user is recipient and not read
// //             { 
// //               isPrivate: true, 
// //               recipientId: new mongoose.Types.ObjectId(userId),
// //               status: { $ne: 'read' }
// //             },
// //             // Group messages where user is not sender, in user's groups, and not read
// //             {
// //               isPrivate: false,
// //               senderId: { $ne: new mongoose.Types.ObjectId(userId) },
// //               channel: { $in: groupIds },
// //               status: { $ne: 'read' }
// //             }
// //           ]
// //         }
// //       },
// //       {
// //         $group: {
// //           _id: {
// //             $cond: [
// //               { $eq: ["$isPrivate", true] },
// //               "$senderId",
// //               "$channel"
// //             ]
// //           },
// //           count: { $sum: 1 }
// //         }
// //       }
// //     ]);

// //     const counts = {};
// //     unreadCounts.forEach(item => {
// //       counts[item._id.toString()] = item.count;
// //     });

// //     res.json(counts);
// //   } catch (err) {
// //     console.error("Unread count error:", err);
// //     res.status(500).json({ message: err.message });
// //   }
// // });

// // // Bulk send API (fallback for socket)
// // app.post('/api/chat/bulk-send', async (req, res) => {
// //   try {
// //     const { senderId, recipientIds, text } = req.body;
    
// //     if (!recipientIds || !Array.isArray(recipientIds) || recipientIds.length === 0) {
// //       return res.status(400).json({ message: "No recipients specified" });
// //     }

// //     const messages = recipientIds.map(recipientId => ({
// //       text,
// //       senderId,
// //       senderName: req.body.senderName || 'Unknown',
// //       recipientId,
// //       isPrivate: true,
// //       status: 'sent',
// //       timestamp: new Date()
// //     }));

// //     const saved = await Message.insertMany(messages);
    
// //     // Emit via socket
// //     saved.forEach(msg => {
// //       io.to(msg.recipientId.toString()).emit("receive_message", msg);
// //     });

// //     res.json({ sent: saved.length });
// //   } catch (err) {
// //     res.status(500).json({ message: err.message });
// //   }
// // });

// // // 5. File Upload
// // app.post('/api/chat/upload', upload.single('file'), (req, res) => {
// //   if (!req.file) return res.status(400).json({ message: "No file uploaded" });
  
// //   res.json({
// //     url: `http://localhost:5000/uploads/${req.file.filename}`,
// //     name: req.file.originalname,
// //     fileType: req.file.mimetype,
// //     size: req.file.size
// //   });
// // });

// // // 6. Module Routes
// // app.use('/api/auth', authRoutes);
// // app.use('/api/attendance', attendanceRoutes);
// // app.use('/api/employees', employeeRoutes);
// // app.use('/api/tasks', taskRoutes);

// // // Health check
// // app.get('/health', (req, res) => {
// //   res.json({ 
// //     status: 'ok', 
// //     timestamp: new Date(),
// //     connections: connectedUsers.size
// //   });
// // });

// // // --- DB & SERVER START ---
// // const PORT = process.env.PORT || 5000;

// // mongoose.connect(process.env.MONGO_URI)
// //   .then(() => {
// //     console.log("✅ MongoDB Connected");
// //     server.listen(PORT, () => {
// //       console.log(`🚀 Server running on http://localhost:${PORT}`);
// //       console.log(`📁 Uploads directory: ${uploadDir}`);
// //     });
// //   })
// //   .catch((err) => {
// //     console.error("❌ MongoDB Connection Error:", err);
// //     process.exit(1);
// //   });

// // // Graceful shutdown
// // process.on('SIGTERM', () => {
// //   console.log('SIGTERM received, shutting down gracefully');
// //   server.close(() => {
// //     console.log('Server closed');
// //     mongoose.connection.close(false, () => {
// //       console.log('MongoDB connection closed');
// //       process.exit(0);
// //     });
// //   });
// // });








// import express from "express";
// import cors from "cors";
// import dotenv from "dotenv";
// import mongoose from "mongoose";
// import http from "http";
// import { Server } from "socket.io";
// import multer from "multer";
// import path from "path";
// import fs from "fs";

// // Route & Model Imports
// import employeeRoutes from './routes/employeeRoutes.js';
// import attendanceRoutes from './routes/attendanceRoutes.js';
// import taskRoutes from './routes/taskRoutes.js';
// import authRoutes from './routes/authRoutes.js';
// import User from './models/Employee.js';
// import Message from './models/Message.js';
// import Group from './models/Group.js';

// dotenv.config();
// const app = express();
// const server = http.createServer(app);

// // CORS Configuration
// const allowedOrigins = ["http://localhost:5173", "http://localhost:5174", "http://localhost:3000"];

// const io = new Server(server, {
//   cors: { 
//     origin: allowedOrigins, 
//     credentials: true,
//     methods: ["GET", "POST", "PUT", "DELETE"]
//   },
//   pingTimeout: 60000,
//   pingInterval: 25000
// });

// // --- FILE STORAGE ---
// const uploadDir = 'uploads';
// if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

// const storage = multer.diskStorage({
//   destination: (req, file, cb) => cb(null, 'uploads/'),
//   filename: (req, file, cb) => {
//     const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
//     cb(null, uniqueSuffix + '-' + file.originalname);
//   }
// });

// const upload = multer({ 
//   storage,
//   limits: { fileSize: 10 * 1024 * 1024 },
//   fileFilter: (req, file, cb) => {
//     const allowedTypes = /jpeg|jpg|png|gif|pdf|doc|docx|txt|webm|mp3|mp4/;
//     const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
//     const mimetype = allowedTypes.test(file.mimetype);
    
//     if (mimetype && extname) {
//       return cb(null, true);
//     } else {
//       cb(new Error('File type not supported'));
//     }
//   }
// });

// // --- MIDDLEWARE ---
// app.use(cors({ 
//   origin: allowedOrigins, 
//   credentials: true 
// }));
// app.use(express.json());
// app.use('/uploads', express.static('uploads'));

// // Error handling middleware for multer
// app.use((err, req, res, next) => {
//   if (err instanceof multer.MulterError) {
//     if (err.code === 'LIMIT_FILE_SIZE') {
//       return res.status(400).json({ message: 'File size too large (max 10MB)' });
//     }
//   }
//   next(err);
// });

// // --- SOCKET.IO CONNECTION MANAGEMENT ---
// const connectedUsers = new Map(); // userId -> socketId

// io.on("connection", (socket) => {
//   console.log("Socket connected:", socket.id);

//   // Identify user and setup rooms
//   socket.on("identify", async (userId) => {
//     try {
//       if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
//         socket.emit("error", { message: "Invalid user ID" });
//         return;
//       }

//       connectedUsers.set(userId, socket.id);
//       socket.userId = userId;
//       socket.join(userId);

//       await User.findByIdAndUpdate(userId, { 
//         isOnline: true, 
//         lastSeen: new Date() 
//       });

//       io.emit("user_status_change", { 
//         userId, 
//         isOnline: true,
//         lastSeen: new Date()
//       });

//       const userGroups = await Group.find({ members: userId });
//       userGroups.forEach(g => {
//         socket.join(g._id.toString());
//         console.log(`User ${userId} joined group room: ${g._id}`);
//       });

//       socket.emit("identified", { success: true, groups: userGroups.map(g => g._id) });

//     } catch (err) {
//       console.error("Identify error:", err);
//       socket.emit("error", { message: "Failed to identify user" });
//     }
//   });

//   socket.on("rejoin_rooms", async (userId) => {
//     try {
//       const groups = await Group.find({ members: userId });
//       groups.forEach(g => socket.join(g._id.toString()));
//       socket.emit("rooms_rejoined", { count: groups.length });
//     } catch (err) {
//       console.error("Rejoin rooms error:", err);
//     }
//   });

//   socket.on("join_channel", (channelId) => {
//     socket.join(channelId);
//     console.log(`Socket ${socket.id} joined channel: ${channelId}`);
//   });

//   socket.on("leave_channel", (channelId) => {
//     socket.leave(channelId);
//     console.log(`Socket ${socket.id} left channel: ${channelId}`);
//   });

//   // Send message
//   socket.on("send_message", async (data) => {
//     try {
//       if (!data.text?.trim() && !data.file?.url) {
//         socket.emit("error", { message: "Message cannot be empty" });
//         return;
//       }

//       const messageData = {
//         channel: data.channel,
//         senderId: data.senderId,
//         senderName: data.sender,
//         senderRole: data.senderRole,
//         recipientId: data.isPrivate ? data.recipientId : null,
//         text: data.text?.trim() || '',
//         file: data.file || null,
//         isPrivate: data.isPrivate || false,
//         status: 'sent',
//         timestamp: new Date(),
//         replyTo: data.replyTo || null,
//         tempId: data.tempId
//       };

//       const newMessage = new Message(messageData);
//       const savedMsg = await newMessage.save();

//       const populatedMsg = await Message.findById(savedMsg._id)
//         .populate('senderId', 'name role')
//         .lean();

//       const target = data.isPrivate ? data.recipientId : data.channel;
      
//       io.to(target).emit("receive_message", populatedMsg);
      
//       if (data.isPrivate) {
//         io.to(data.senderId).emit("receive_message", populatedMsg);
//       }

//       setTimeout(() => {
//         Message.findByIdAndUpdate(savedMsg._id, { status: 'delivered' }).exec();
//         io.to(data.senderId).emit("message_delivered", {
//           messageId: savedMsg._id,
//           tempId: data.tempId,
//           status: 'delivered'
//         });
//       }, 500);

//     } catch (err) {
//       console.error("Error saving message:", err);
//       socket.emit("error", { message: "Failed to send message", tempId: data.tempId });
//     }
//   });

//   // Bulk messaging
//   socket.on("send_bulk_message", async (data) => {
//     try {
//       if (!data.recipients || !Array.isArray(data.recipients) || data.recipients.length === 0) {
//         socket.emit("error", { message: "No recipients specified" });
//         return;
//       }

//       const messagesToSave = data.recipients.map(recipientId => ({
//         text: data.text,
//         senderId: data.senderId,
//         senderName: data.sender,
//         recipientId: recipientId,
//         isPrivate: true,
//         status: 'sent',
//         timestamp: new Date()
//       }));

//       const savedMessages = await Message.insertMany(messagesToSave);
      
//       savedMessages.forEach(msg => {
//         io.to(msg.recipientId.toString()).emit("receive_message", msg);
//         io.to(data.senderId).emit("receive_message", msg);
//       });

//       socket.emit("bulk_sent", { count: savedMessages.length });

//     } catch (err) {
//       console.error("Bulk save error:", err);
//       socket.emit("error", { message: "Failed to send bulk messages" });
//     }
//   });

//   // Typing indicator
//   socket.on("typing", ({ chatId, userId, isTyping }) => {
//     if (!chatId || !userId) return;
//     socket.to(chatId).emit("typing", { userId, isTyping, chatId });
//   });

//   // Edit message
//   socket.on("edit_message", async ({ messageId, newText, chatId }) => {
//     try {
//       if (!mongoose.Types.ObjectId.isValid(messageId)) {
//         socket.emit("error", { message: "Invalid message ID" });
//         return;
//       }

//       const message = await Message.findById(messageId);
//       if (!message) {
//         socket.emit("error", { message: "Message not found" });
//         return;
//       }

//       if (message.senderId.toString() !== socket.userId) {
//         socket.emit("error", { message: "Unauthorized to edit this message" });
//         return;
//       }

//       await Message.findByIdAndUpdate(messageId, { 
//         text: newText, 
//         edited: true,
//         editedAt: new Date()
//       });

//       io.to(chatId).emit("message_edited", { 
//         messageId, 
//         newText,
//         editedAt: new Date()
//       });

//     } catch (err) {
//       console.error("Edit message error:", err);
//       socket.emit("error", { message: "Failed to edit message" });
//     }
//   });

//   // Delete message
//   socket.on("delete_message", async ({ messageId, chatId }) => {
//     try {
//       if (!mongoose.Types.ObjectId.isValid(messageId)) return;

//       const message = await Message.findById(messageId);
//       if (!message) return;

//       const user = await User.findById(socket.userId);
//       if (message.senderId.toString() !== socket.userId && user?.role !== 'admin') {
//         socket.emit("error", { message: "Unauthorized to delete this message" });
//         return;
//       }

//       await Message.findByIdAndDelete(messageId);
//       io.to(chatId).emit("message_deleted", { messageId });

//     } catch (err) {
//       console.error("Delete message error:", err);
//       socket.emit("error", { message: "Failed to delete message" });
//     }
//   });

//   // Pin message
//   socket.on("pin_message", async ({ messageId, chatId, pinnedBy }) => {
//     try {
//       if (!mongoose.Types.ObjectId.isValid(messageId)) return;

//       const pinCount = await Message.countDocuments({ channel: chatId, pinned: true });
//       if (pinCount >= 3) {
//         socket.emit("error", { message: "Maximum 3 pinned messages allowed" });
//         return;
//       }

//       await Message.findByIdAndUpdate(messageId, { 
//         pinned: true, 
//         pinnedBy, 
//         pinnedAt: new Date() 
//       });

//       io.to(chatId).emit("message_pinned", { messageId, pinnedBy });

//     } catch (err) {
//       console.error("Pin message error:", err);
//       socket.emit("error", { message: "Failed to pin message" });
//     }
//   });

//   // Unpin message
//   socket.on("unpin_message", async ({ messageId, chatId }) => {
//     try {
//       if (!mongoose.Types.ObjectId.isValid(messageId)) return;

//       await Message.findByIdAndUpdate(messageId, { 
//         pinned: false, 
//         $unset: { pinnedBy: 1, pinnedAt: 1 } 
//       });

//       io.to(chatId).emit("message_unpinned", { messageId });

//     } catch (err) {
//       console.error("Unpin message error:", err);
//       socket.emit("error", { message: "Failed to unpin message" });
//     }
//   });

//   // Add reaction
//   socket.on("add_reaction", async ({ messageId, userId, emoji, chatId }) => {
//     try {
//       await Message.findByIdAndUpdate(messageId, {
//         $addToSet: { reactions: { userId, emoji } }
//       });
//       io.to(chatId).emit("reaction_added", { messageId, userId, emoji });
//     } catch (err) {
//       console.error("Add reaction error:", err);
//     }
//   });

//   // Remove reaction
//   socket.on("remove_reaction", async ({ messageId, userId, chatId }) => {
//     try {
//       await Message.findByIdAndUpdate(messageId, {
//         $pull: { reactions: { userId } }
//       });
//       io.to(chatId).emit("reaction_removed", { messageId, userId });
//     } catch (err) {
//       console.error("Remove reaction error:", err);
//     }
//   });

//   // Mark as delivered
//   socket.on("message_delivered", async (data) => {
//     try {
//       if (!data.messageId || !mongoose.Types.ObjectId.isValid(data.messageId)) return;
      
//       await Message.findByIdAndUpdate(data.messageId, { status: 'delivered' });
//       io.to(data.senderId).emit("message_delivered", {
//         messageId: data.messageId,
//         status: 'delivered'
//       });
//     } catch (err) {
//       console.error("Delivered receipt error:", err);
//     }
//   });

//   // Mark as read
//   socket.on("message_read", async (data) => {
//     try {
//       if (!data.messageId || !mongoose.Types.ObjectId.isValid(data.messageId)) return;

//       await Message.findByIdAndUpdate(data.messageId, { status: 'read' });

//       io.to(data.senderId).emit("message_read", {
//         messageId: data.messageId,
//         readerId: data.readerId,
//         chatId: data.chatId,
//         isPrivate: data.isPrivate
//       });

//       io.to(data.senderId).emit("message_status_update", {
//         messageId: data.messageId,
//         status: 'read'
//       });

//     } catch (err) {
//       console.error("Read receipt error:", err);
//     }
//   });

//   // Mark all messages as read in chat
//   socket.on("mark_all_read", async ({ chatId, userId, isPrivate }) => {
//     try {
//       let query = {};
//       if (isPrivate) {
//         query = { 
//           isPrivate: true, 
//           senderId: chatId, 
//           recipientId: userId,
//           status: { $ne: 'read' }
//         };
//       } else {
//         query = {
//           channel: chatId,
//           senderId: { $ne: userId },
//           status: { $ne: 'read' }
//         };
//       }

//       await Message.updateMany(query, { status: 'read' });
      
//       io.to(userId).emit("messages_read", { chatId });
      
//       const messages = await Message.find(query);
//       messages.forEach(msg => {
//         io.to(msg.senderId.toString()).emit("message_read", {
//           messageId: msg._id,
//           readerId: userId,
//           chatId
//         });
//       });

//     } catch (err) {
//       console.error("Mark all read error:", err);
//     }
//   });

//   // Disconnect
//   socket.on("disconnect", async (reason) => {
//     console.log("User disconnected:", socket.id, "Reason:", reason);
    
//     if (socket.userId) {
//       connectedUsers.delete(socket.userId);
//       const lastSeen = new Date();
      
//       try {
//         await User.findByIdAndUpdate(socket.userId, { 
//           isOnline: false, 
//           lastSeen 
//         });
        
//         io.emit("user_status_change", {
//           userId: socket.userId,
//           isOnline: false,
//           lastSeen
//         });
//       } catch (err) {
//         console.error("Disconnect status update error:", err);
//       }
//     }
//   });

//   socket.on("error", (err) => {
//     console.error("Socket error:", err);
//   });
// });

// // --- API ROUTES ---

// // 1. User List
// app.get('/api/users/list', async (req, res) => {
//   try {
//     const users = await User.find(
//       {}, 
//       'name role email _id isOnline lastSeen department'
//     ).sort({ name: 1 });
    
//     res.json(users);
//   } catch (err) { 
//     res.status(500).json({ message: err.message }); 
//   }
// });

// // 2. Groups API
// app.get('/api/groups/list/:userId', async (req, res) => {
//   try {
//     const { userId } = req.params;
    
//     if (!mongoose.Types.ObjectId.isValid(userId)) {
//       return res.status(400).json({ message: "Invalid user ID" });
//     }

//     const groups = await Group.find({ members: userId })
//       .populate('members', 'name _id')
//       .populate('createdBy', 'name')
//       .sort({ createdAt: -1 });
      
//     res.json(groups);
//   } catch (err) { 
//     res.status(500).json({ message: err.message }); 
//   }
// });

// app.get('/api/groups/:groupId', async (req, res) => {
//   try {
//     const { groupId } = req.params;
    
//     if (!mongoose.Types.ObjectId.isValid(groupId)) {
//       return res.status(400).json({ message: "Invalid group ID" });
//     }

//     const group = await Group.findById(groupId)
//       .populate('members', 'name _id isOnline')
//       .populate('createdBy', 'name');
      
//     if (!group) return res.status(404).json({ message: "Group not found" });
    
//     res.json(group);
//   } catch (err) { 
//     res.status(500).json({ message: err.message }); 
//   }
// });

// app.post('/api/groups/create', async (req, res) => {
//   try {
//     const { name, members, createdBy } = req.body;

//     if (!name?.trim() || !members || !Array.isArray(members) || members.length === 0) {
//       return res.status(400).json({ message: "Group name and at least one member required" });
//     }

//     if (!mongoose.Types.ObjectId.isValid(createdBy)) {
//       return res.status(400).json({ message: "Invalid creator ID" });
//     }

//     const allMembers = Array.from(new Set([...members, createdBy]));
    
//     const newGroup = new Group({ 
//       name: name.trim(), 
//       members: allMembers, 
//       createdBy 
//     });
    
//     await newGroup.save();
//     await newGroup.populate('members', 'name _id');

//     allMembers.forEach(mId => {
//       io.to(mId.toString()).emit("new_group_created", newGroup);
//     });

//     res.status(201).json(newGroup);
//   } catch (err) { 
//     res.status(500).json({ message: err.message }); 
//   }
// });

// // Add members to group
// app.put('/api/groups/:groupId/add-members', async (req, res) => {
//   try {
//     const { groupId } = req.params;
//     const { newMembers, addedBy } = req.body;

//     if (!mongoose.Types.ObjectId.isValid(groupId)) {
//       return res.status(400).json({ message: "Invalid group ID" });
//     }

//     if (!newMembers || !Array.isArray(newMembers) || newMembers.length === 0) {
//       return res.status(400).json({ message: "No members to add" });
//     }

//     for (const id of newMembers) {
//       if (!mongoose.Types.ObjectId.isValid(id)) {
//         return res.status(400).json({ message: `Invalid member ID: ${id}` });
//       }
//     }

//     const group = await Group.findById(groupId);
//     if (!group) return res.status(404).json({ message: "Group not found" });

//     const existingMembers = group.members.map(m => m.toString());
//     const uniqueNewMembers = newMembers.filter(mId => !existingMembers.includes(mId));

//     if (uniqueNewMembers.length === 0) {
//       return res.status(400).json({ message: "All members already in group" });
//     }

//     group.members = [...group.members, ...uniqueNewMembers];
//     await group.save();
//     await group.populate('members', 'name _id');

//     uniqueNewMembers.forEach(memberId => {
//       const memberSocketId = connectedUsers.get(memberId);
//       if (memberSocketId) {
//         const memberSocket = io.sockets.sockets.get(memberSocketId);
//         if (memberSocket) memberSocket.join(groupId);
//       }
//       io.to(memberId).emit("added_to_group", { groupId, groupName: group.name });
//     });

//     group.members.forEach(mId => {
//       io.to(mId.toString()).emit("group_members_updated", {
//         groupId: group._id,
//         newMembers: uniqueNewMembers,
//         allMembers: group.members,
//         updatedBy: addedBy
//       });
//     });

//     const addedNames = await User.find({ _id: { $in: uniqueNewMembers } }, 'name');
//     const systemMessage = new Message({
//       channel: groupId,
//       isPrivate: false,
//       sender: "System",
//       senderId: 'system',
//       text: `${addedNames.map(n => n.name).join(', ')} added to the group`,
//       isSystemMessage: true,
//       timestamp: new Date(),
//       status: 'sent'
//     });
//     await systemMessage.save();
//     io.to(groupId).emit("receive_message", systemMessage);

//     res.json({ message: "Members added successfully", group, addedMembers: uniqueNewMembers });
//   } catch (err) {
//     console.error("Add members error:", err);
//     res.status(500).json({ message: err.message });
//   }
// });

// // Remove member from group
// app.delete('/api/groups/:groupId/remove-member', async (req, res) => {
//   try {
//     const { groupId } = req.params;
//     const { memberId, removedBy } = req.query;

//     if (!mongoose.Types.ObjectId.isValid(groupId) || !mongoose.Types.ObjectId.isValid(memberId)) {
//       return res.status(400).json({ message: "Invalid ID format" });
//     }

//     const group = await Group.findById(groupId);
//     if (!group) return res.status(404).json({ message: "Group not found" });

//     if (group.createdBy.toString() !== removedBy) {
//       return res.status(403).json({ message: "Only group creator can remove members" });
//     }

//     if (memberId === group.createdBy.toString()) {
//       return res.status(400).json({ message: "Cannot remove group creator" });
//     }

//     group.members = group.members.filter(m => m.toString() !== memberId);
//     await group.save();

//     const memberSocketId = connectedUsers.get(memberId);
//     if (memberSocketId) {
//       const memberSocket = io.sockets.sockets.get(memberSocketId);
//       if (memberSocket) memberSocket.leave(groupId);
//     }

//     io.to(memberId).emit("removed_from_group", {
//       groupId: group._id,
//       groupName: group.name
//     });

//     group.members.forEach(mId => {
//       io.to(mId.toString()).emit("group_members_updated", {
//         groupId: group._id,
//         removedMember: memberId,
//         allMembers: group.members,
//         updatedBy: removedBy
//       });
//     });

//     const systemMessage = new Message({
//       channel: groupId,
//       isPrivate: false,
//       sender: "System",
//       senderId: 'system',
//       text: `A member was removed from the group`,
//       isSystemMessage: true,
//       timestamp: new Date(),
//       status: 'sent'
//     });
//     await systemMessage.save();
//     io.to(groupId).emit("receive_message", systemMessage);

//     res.json({ message: "Member removed successfully", group });
//   } catch (err) {
//     console.error("Remove member error:", err);
//     res.status(500).json({ message: err.message });
//   }
// });

// // Leave group (for non-creators)
// app.post('/api/groups/:groupId/leave', async (req, res) => {
//   try {
//     const { groupId } = req.params;
//     const { userId } = req.body;

//     if (!mongoose.Types.ObjectId.isValid(groupId) || !mongoose.Types.ObjectId.isValid(userId)) {
//       return res.status(400).json({ message: "Invalid ID format" });
//     }

//     const group = await Group.findById(groupId);
//     if (!group) return res.status(404).json({ message: "Group not found" });

//     if (group.createdBy.toString() === userId) {
//       return res.status(400).json({ message: "Creator cannot leave, delete group instead" });
//     }

//     group.members = group.members.filter(m => m.toString() !== userId);
//     await group.save();

//     const userSocketId = connectedUsers.get(userId);
//     if (userSocketId) {
//       const userSocket = io.sockets.sockets.get(userSocketId);
//       if (userSocket) userSocket.leave(groupId);
//     }

//     io.to(userId).emit("left_group", { groupId, groupName: group.name });

//     group.members.forEach(mId => {
//       io.to(mId.toString()).emit("group_members_updated", {
//         groupId: group._id,
//         leftMember: userId,
//         allMembers: group.members
//       });
//     });

//     const systemMessage = new Message({
//       channel: groupId,
//       isPrivate: false,
//       sender: "System",
//       senderId: 'system',
//       text: `A member left the group`,
//       isSystemMessage: true,
//       timestamp: new Date(),
//       status: 'sent'
//     });
//     await systemMessage.save();
//     io.to(groupId).emit("receive_message", systemMessage);

//     res.json({ message: "Left group successfully" });
//   } catch (err) {
//     res.status(500).json({ message: err.message });
//   }
// });

// app.delete('/api/groups/:groupId', async (req, res) => {
//   try {
//     const { groupId } = req.params;
//     const { userId } = req.query;

//     if (!mongoose.Types.ObjectId.isValid(groupId)) {
//       return res.status(400).json({ message: "Invalid group ID" });
//     }

//     const group = await Group.findById(groupId);
//     if (!group) return res.status(404).json({ message: "Group not found" });

//     if (group.createdBy.toString() !== userId) {
//       return res.status(403).json({ message: "Not authorized to delete this group" });
//     }

//     group.members.forEach(mId => {
//       io.to(mId.toString()).emit("group_deleted", { groupId, groupName: group.name });
//     });

//     await Group.findByIdAndDelete(groupId);
//     await Message.deleteMany({ channel: groupId });

//     res.json({ message: "Group deleted successfully" });
//   } catch (err) {
//     res.status(500).json({ message: err.message });
//   }
// });

// // 3. Chat History with Pagination
// app.get('/api/chat/history', async (req, res) => {
//   try {
//     const { type, id, userId, page = 1, limit = 50 } = req.query;
    
//     if (!mongoose.Types.ObjectId.isValid(userId) || (type === 'private' && !mongoose.Types.ObjectId.isValid(id))) {
//       return res.status(400).json({ message: "Invalid ID format" });
//     }

//     let query = {};
//     if (type === 'private') {
//       query = {
//         isPrivate: true,
//         $or: [
//           { senderId: userId, recipientId: id },
//           { senderId: id, recipientId: userId }
//         ]
//       };
//     } else {
//       query = { channel: id, isPrivate: false };
//     }

//     const skip = (parseInt(page) - 1) * parseInt(limit);
    
//     const history = await Message.find(query)
//       .sort({ timestamp: -1 })
//       .skip(skip)
//       .limit(parseInt(limit))
//       .populate('senderId', 'name role')
//       .lean();

//     res.json(history.reverse());
//   } catch (err) { 
//     res.status(500).json({ message: err.message }); 
//   }
// });

// // 4. Pinned Messages
// app.get('/api/chat/pinned/:chatId', async (req, res) => {
//   try {
//     const { chatId } = req.params;
    
//     const pinned = await Message.find({
//       channel: chatId,
//       pinned: true
//     })
//     .sort({ pinnedAt: -1 })
//     .populate('pinnedBy', 'name')
//     .lean();
    
//     res.json(pinned);
//   } catch (err) {
//     res.status(500).json({ message: err.message });
//   }
// });

// app.post('/api/chat/pin', async (req, res) => {
//   try {
//     const { messageId, chatId, pinnedBy } = req.body;

//     if (!mongoose.Types.ObjectId.isValid(messageId) || !mongoose.Types.ObjectId.isValid(pinnedBy)) {
//       return res.status(400).json({ message: "Invalid ID" });
//     }

//     const pinCount = await Message.countDocuments({ channel: chatId, pinned: true });
//     if (pinCount >= 3) {
//       return res.status(400).json({ message: "Maximum 3 pinned messages allowed" });
//     }

//     await Message.findByIdAndUpdate(messageId, {
//       pinned: true,
//       pinnedBy,
//       pinnedAt: new Date()
//     });

//     io.to(chatId).emit("message_pinned", { messageId, pinnedBy });
//     res.json({ success: true });
//   } catch (err) {
//     res.status(500).json({ message: err.message });
//   }
// });

// app.post('/api/chat/unpin', async (req, res) => {
//   try {
//     const { messageId, chatId } = req.body;
    
//     if (!mongoose.Types.ObjectId.isValid(messageId)) {
//       return res.status(400).json({ message: "Invalid message ID" });
//     }

//     await Message.findByIdAndUpdate(messageId, {
//       pinned: false,
//       $unset: { pinnedBy: 1, pinnedAt: 1 }
//     });

//     io.to(chatId).emit("message_unpinned", { messageId });
//     res.json({ success: true });
//   } catch (err) {
//     res.status(500).json({ message: err.message });
//   }
// });

// // Unread Counts
// app.get('/api/chat/unread/:userId', async (req, res) => {
//   try {
//     const { userId } = req.params;
    
//     if (!mongoose.Types.ObjectId.isValid(userId)) {
//       return res.status(400).json({ message: "Invalid user ID" });
//     }

//     const userGroups = await Group.find({ members: userId }, '_id');
//     const groupIds = userGroups.map(g => g._id.toString());

//     const unreadCounts = await Message.aggregate([
//       {
//         $match: {
//           $or: [
//             { 
//               isPrivate: true, 
//               recipientId: new mongoose.Types.ObjectId(userId),
//               status: { $ne: 'read' }
//             },
//             {
//               isPrivate: false,
//               senderId: { $ne: new mongoose.Types.ObjectId(userId) },
//               channel: { $in: groupIds },
//               status: { $ne: 'read' }
//             }
//           ]
//         }
//       },
//       {
//         $group: {
//           _id: {
//             $cond: [
//               { $eq: ["$isPrivate", true] },
//               "$senderId",
//               "$channel"
//             ]
//           },
//           count: { $sum: 1 }
//         }
//       }
//     ]);

//     const counts = {};
//     unreadCounts.forEach(item => {
//       counts[item._id.toString()] = item.count;
//     });

//     res.json(counts);
//   } catch (err) {
//     console.error("Unread count error:", err);
//     res.status(500).json({ message: err.message });
//   }
// });

// // Bulk send API (fallback)
// app.post('/api/chat/bulk-send', async (req, res) => {
//   try {
//     const { senderId, recipientIds, text } = req.body;
    
//     if (!recipientIds || !Array.isArray(recipientIds) || recipientIds.length === 0) {
//       return res.status(400).json({ message: "No recipients specified" });
//     }

//     const messages = recipientIds.map(recipientId => ({
//       text,
//       senderId,
//       senderName: req.body.senderName || 'Unknown',
//       recipientId,
//       isPrivate: true,
//       status: 'sent',
//       timestamp: new Date()
//     }));

//     const saved = await Message.insertMany(messages);
    
//     saved.forEach(msg => {
//       io.to(msg.recipientId.toString()).emit("receive_message", msg);
//     });

//     res.json({ sent: saved.length });
//   } catch (err) {
//     res.status(500).json({ message: err.message });
//   }
// });

// // 5. File Upload
// app.post('/api/chat/upload', upload.single('file'), (req, res) => {
//   if (!req.file) return res.status(400).json({ message: "No file uploaded" });
  
//   res.json({
//     url: `http://localhost:5000/uploads/${req.file.filename}`,
//     name: req.file.originalname,
//     fileType: req.file.mimetype,
//     size: req.file.size
//   });
// });

// // 6. Module Routes
// app.use('/api/auth', authRoutes);
// app.use('/api/attendance', attendanceRoutes);
// app.use('/api/employees', employeeRoutes);
// app.use('/api/tasks', taskRoutes);

// // Health check
// app.get('/health', (req, res) => {
//   res.json({ 
//     status: 'ok', 
//     timestamp: new Date(),
//     connections: connectedUsers.size
//   });
// });

// // --- DB & SERVER START ---
// const PORT = process.env.PORT || 5000;

// mongoose.connect(process.env.MONGO_URI)
//   .then(() => {
//     console.log("✅ MongoDB Connected");
//     server.listen(PORT, () => {
//       console.log(`🚀 Server running on http://localhost:${PORT}`);
//       console.log(`📁 Uploads directory: ${uploadDir}`);
//     });
//   })
//   .catch((err) => {
//     console.error("❌ MongoDB Connection Error:", err);
//     process.exit(1);
//   });

// process.on('SIGTERM', () => {
//   console.log('SIGTERM received, shutting down gracefully');
//   server.close(() => {
//     console.log('Server closed');
//     mongoose.connection.close(false, () => {
//       console.log('MongoDB connection closed');
//       process.exit(0);
//     });
//   });
// });














//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////


import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import http from "http";
import { Server } from "socket.io";
import multer from "multer";
import path from "path";
import fs from "fs";

// Route & Model Imports
import employeeRoutes from './routes/employeeRoutes.js';
import attendanceRoutes from './routes/attendanceRoutes.js';
import taskRoutes from './routes/taskRoutes.js';
import authRoutes from './routes/authRoutes.js';
import User from './models/Employee.js';
import Message from './models/Message.js';
import Group from './models/Group.js';

dotenv.config();
const app = express();
const server = http.createServer(app);

// CORS Configuration
const allowedOrigins = ["http://localhost:5173", "http://localhost:5174", "http://localhost:3000"];

const io = new Server(server, {
  cors: { 
    origin: allowedOrigins, 
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE"]
  },
  pingTimeout: 60000,
  pingInterval: 25000
});

// --- FILE STORAGE ---
const uploadDir = 'uploads';
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + '-' + file.originalname);
  }
});

const upload = multer({ 
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|pdf|doc|docx|txt|webm|mp3|mp4/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('File type not supported'));
    }
  }
});

// --- MIDDLEWARE ---
app.use(cors({ 
  origin: allowedOrigins, 
  credentials: true 
}));
app.use(express.json());
app.use('/uploads', express.static('uploads'));

// Error handling middleware for multer
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ message: 'File size too large (max 10MB)' });
    }
  }
  next(err);
});

// --- SOCKET.IO CONNECTION MANAGEMENT ---
const connectedUsers = new Map(); // userId -> socketId

io.on("connection", (socket) => {
  console.log("Socket connected:", socket.id);

  socket.on("identify", async (userId) => {
    try {
      if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
        socket.emit("error", { message: "Invalid user ID" });
        return;
      }

      connectedUsers.set(userId, socket.id);
      socket.userId = userId;
      socket.join(userId);

      await User.findByIdAndUpdate(userId, { 
        isOnline: true, 
        lastSeen: new Date() 
      });

      io.emit("user_status_change", { 
        userId, 
        isOnline: true,
        lastSeen: new Date()
      });

      const userGroups = await Group.find({ members: userId });
      userGroups.forEach(g => {
        socket.join(g._id.toString());
        console.log(`User ${userId} joined group room: ${g._id}`);
      });

      socket.emit("identified", { success: true, groups: userGroups.map(g => g._id) });

    } catch (err) {
      console.error("Identify error:", err);
      socket.emit("error", { message: "Failed to identify user" });
    }
  });

  socket.on("rejoin_rooms", async (userId) => {
    try {
      const groups = await Group.find({ members: userId });
      groups.forEach(g => socket.join(g._id.toString()));
      socket.emit("rooms_rejoined", { count: groups.length });
    } catch (err) {
      console.error("Rejoin rooms error:", err);
    }
  });

  socket.on("join_channel", (channelId) => {
    socket.join(channelId);
    console.log(`Socket ${socket.id} joined channel: ${channelId}`);
  });

  socket.on("leave_channel", (channelId) => {
    socket.leave(channelId);
    console.log(`Socket ${socket.id} left channel: ${channelId}`);
  });

  // Send message
  socket.on("send_message", async (data) => {
    try {
      if (!data.text?.trim() && !data.file?.url) {
        socket.emit("error", { message: "Message cannot be empty" });
        return;
      }

      const messageData = {
        channel: data.channel,
        senderId: data.senderId,
        senderName: data.sender,
        senderRole: data.senderRole,
        recipientId: data.isPrivate ? data.recipientId : null,
        text: data.text?.trim() || '',
        file: data.file || null,
        isPrivate: data.isPrivate || false,
        status: 'sent',
        timestamp: new Date(),
        replyTo: data.replyTo || null,
        tempId: data.tempId
      };

      const newMessage = new Message(messageData);
      const savedMsg = await newMessage.save();

      const populatedMsg = await Message.findById(savedMsg._id)
        .populate('senderId', 'name role')
        .lean();


        // ✅ Add this line to attach the tempId
    populatedMsg.tempId = data.tempId;

      const target = data.isPrivate ? data.recipientId : data.channel;
      
      io.to(target).emit("receive_message", populatedMsg);
      
      if (data.isPrivate) {
        io.to(data.senderId).emit("receive_message", populatedMsg);
      }

      setTimeout(() => {
        Message.findByIdAndUpdate(savedMsg._id, { status: 'delivered' }).exec();
        io.to(data.senderId).emit("message_delivered", {
          messageId: savedMsg._id,
          tempId: data.tempId,
          status: 'delivered'
        });
      }, 500);

    } catch (err) {
      console.error("Error saving message:", err);
      socket.emit("error", { message: "Failed to send message", tempId: data.tempId });
    }
  });

  // Bulk messaging
  socket.on("send_bulk_message", async (data) => {
    try {
      if (!data.recipients || !Array.isArray(data.recipients) || data.recipients.length === 0) {
        socket.emit("error", { message: "No recipients specified" });
        return;
      }

      const messagesToSave = data.recipients.map(recipientId => ({
        text: data.text,
        senderId: data.senderId,
        senderName: data.sender,
        recipientId: recipientId,
        isPrivate: true,
        status: 'sent',
        timestamp: new Date()
      }));

      const savedMessages = await Message.insertMany(messagesToSave);
      
      savedMessages.forEach(msg => {
        io.to(msg.recipientId.toString()).emit("receive_message", msg);
        io.to(data.senderId).emit("receive_message", msg);
      });

      socket.emit("bulk_sent", { count: savedMessages.length });

    } catch (err) {
      console.error("Bulk save error:", err);
      socket.emit("error", { message: "Failed to send bulk messages" });
    }
  });

  // Typing indicator
  socket.on("typing", ({ chatId, userId, isTyping }) => {
    if (!chatId || !userId) return;
    socket.to(chatId).emit("typing", { userId, isTyping, chatId });
  });

  // Edit message
  socket.on("edit_message", async ({ messageId, newText, chatId }) => {
    try {
      if (!mongoose.Types.ObjectId.isValid(messageId)) {
        socket.emit("error", { message: "Invalid message ID" });
        return;
      }

      const message = await Message.findById(messageId);
      if (!message) {
        socket.emit("error", { message: "Message not found" });
        return;
      }

      if (message.senderId.toString() !== socket.userId) {
        socket.emit("error", { message: "Unauthorized to edit this message" });
        return;
      }

      await Message.findByIdAndUpdate(messageId, { 
        text: newText, 
        edited: true,
        editedAt: new Date()
      });

      io.to(chatId).emit("message_edited", { 
        messageId, 
        newText,
        editedAt: new Date()
      });

    } catch (err) {
      console.error("Edit message error:", err);
      socket.emit("error", { message: "Failed to edit message" });
    }
  });

  // Delete message
  socket.on("delete_message", async ({ messageId, chatId }) => {
    try {
      if (!mongoose.Types.ObjectId.isValid(messageId)) return;

      const message = await Message.findById(messageId);
      if (!message) return;

      const user = await User.findById(socket.userId);
      if (message.senderId.toString() !== socket.userId && user?.role !== 'admin') {
        socket.emit("error", { message: "Unauthorized to delete this message" });
        return;
      }

      await Message.findByIdAndDelete(messageId);
      io.to(chatId).emit("message_deleted", { messageId });

    } catch (err) {
      console.error("Delete message error:", err);
      socket.emit("error", { message: "Failed to delete message" });
    }
  });

  // Pin message
  socket.on("pin_message", async ({ messageId, chatId, pinnedBy }) => {
    try {
      if (!mongoose.Types.ObjectId.isValid(messageId)) return;

      const pinCount = await Message.countDocuments({ channel: chatId, pinned: true });
      if (pinCount >= 3) {
        socket.emit("error", { message: "Maximum 3 pinned messages allowed" });
        return;
      }

      await Message.findByIdAndUpdate(messageId, { 
        pinned: true, 
        pinnedBy, 
        pinnedAt: new Date() 
      });

      io.to(chatId).emit("message_pinned", { messageId, pinnedBy });

    } catch (err) {
      console.error("Pin message error:", err);
      socket.emit("error", { message: "Failed to pin message" });
    }
  });

  // Unpin message
  socket.on("unpin_message", async ({ messageId, chatId }) => {
    try {
      if (!mongoose.Types.ObjectId.isValid(messageId)) return;

      await Message.findByIdAndUpdate(messageId, { 
        pinned: false, 
        $unset: { pinnedBy: 1, pinnedAt: 1 } 
      });

      io.to(chatId).emit("message_unpinned", { messageId });

    } catch (err) {
      console.error("Unpin message error:", err);
      socket.emit("error", { message: "Failed to unpin message" });
    }
  });

  // Add reaction
  socket.on("add_reaction", async ({ messageId, userId, emoji, chatId }) => {
    try {
      await Message.findByIdAndUpdate(messageId, {
        $addToSet: { reactions: { userId, emoji } }
      });
      io.to(chatId).emit("reaction_added", { messageId, userId, emoji });
    } catch (err) {
      console.error("Add reaction error:", err);
    }
  });

  // Remove reaction
  socket.on("remove_reaction", async ({ messageId, userId, chatId }) => {
    try {
      await Message.findByIdAndUpdate(messageId, {
        $pull: { reactions: { userId } }
      });
      io.to(chatId).emit("reaction_removed", { messageId, userId });
    } catch (err) {
      console.error("Remove reaction error:", err);
    }
  });

  // Mark as delivered
  socket.on("message_delivered", async (data) => {
    try {
      if (!data.messageId || !mongoose.Types.ObjectId.isValid(data.messageId)) return;
      
      await Message.findByIdAndUpdate(data.messageId, { status: 'delivered' });
      io.to(data.senderId).emit("message_delivered", {
        messageId: data.messageId,
        status: 'delivered'
      });
    } catch (err) {
      console.error("Delivered receipt error:", err);
    }
  });

  // Mark as read
  socket.on("message_read", async (data) => {
    try {
      if (!data.messageId || !mongoose.Types.ObjectId.isValid(data.messageId)) return;

      await Message.findByIdAndUpdate(data.messageId, { status: 'read' });

      io.to(data.senderId).emit("message_read", {
        messageId: data.messageId,
        readerId: data.readerId,
        chatId: data.chatId,
        isPrivate: data.isPrivate
      });

      io.to(data.senderId).emit("message_status_update", {
        messageId: data.messageId,
        status: 'read'
      });

    } catch (err) {
      console.error("Read receipt error:", err);
    }
  });

  // Mark all messages as read in chat
  socket.on("mark_all_read", async ({ chatId, userId, isPrivate }) => {
    try {
      let query = {};
      if (isPrivate) {
        query = { 
          isPrivate: true, 
          senderId: chatId, 
          recipientId: userId,
          status: { $ne: 'read' }
        };
      } else {
        query = {
          channel: chatId,
          senderId: { $ne: userId },
          status: { $ne: 'read' }
        };
      }

      await Message.updateMany(query, { status: 'read' });
      
      io.to(userId).emit("messages_read", { chatId });
      
      const messages = await Message.find(query);
      messages.forEach(msg => {
        io.to(msg.senderId.toString()).emit("message_read", {
          messageId: msg._id,
          readerId: userId,
          chatId
        });
      });

    } catch (err) {
      console.error("Mark all read error:", err);
    }
  });

  // Disconnect
  socket.on("disconnect", async (reason) => {
    console.log("User disconnected:", socket.id, "Reason:", reason);
    
    if (socket.userId) {
      connectedUsers.delete(socket.userId);
      const lastSeen = new Date();
      
      try {
        await User.findByIdAndUpdate(socket.userId, { 
          isOnline: false, 
          lastSeen 
        });
        
        io.emit("user_status_change", {
          userId: socket.userId,
          isOnline: false,
          lastSeen
        });
      } catch (err) {
        console.error("Disconnect status update error:", err);
      }
    }
  });

  socket.on("error", (err) => {
    console.error("Socket error:", err);
  });
});

// --- API ROUTES ---

// 1. User List
app.get('/api/users/list', async (req, res) => {
  try {
    const users = await User.find(
      {}, 
      'name role email _id isOnline lastSeen department'
    ).sort({ name: 1 });
    
    res.json(users);
  } catch (err) { 
    res.status(500).json({ message: err.message }); 
  }
});

// 2. Groups API
app.get('/api/groups/list/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: "Invalid user ID" });
    }

    const groups = await Group.find({ members: userId })
      .populate('members', 'name _id')
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 });
      
    res.json(groups);
  } catch (err) { 
    res.status(500).json({ message: err.message }); 
  }
});

app.get('/api/groups/:groupId', async (req, res) => {
  try {
    const { groupId } = req.params;
    
    if (!mongoose.Types.ObjectId.isValid(groupId)) {
      return res.status(400).json({ message: "Invalid group ID" });
    }

    const group = await Group.findById(groupId)
      .populate('members', 'name _id isOnline')
      .populate('createdBy', 'name');
      
    if (!group) return res.status(404).json({ message: "Group not found" });
    
    res.json(group);
  } catch (err) { 
    res.status(500).json({ message: err.message }); 
  }
});

app.post('/api/groups/create', async (req, res) => {
  try {
    const { name, members, createdBy } = req.body;

    if (!name?.trim() || !members || !Array.isArray(members) || members.length === 0) {
      return res.status(400).json({ message: "Group name and at least one member required" });
    }

    if (!mongoose.Types.ObjectId.isValid(createdBy)) {
      return res.status(400).json({ message: "Invalid creator ID" });
    }

    const allMembers = Array.from(new Set([...members, createdBy]));
    
    const newGroup = new Group({ 
      name: name.trim(), 
      members: allMembers, 
      createdBy 
    });
    
    await newGroup.save();
    await newGroup.populate('members', 'name _id');

    allMembers.forEach(mId => {
      io.to(mId.toString()).emit("new_group_created", newGroup);
    });

    res.status(201).json(newGroup);
  } catch (err) { 
    res.status(500).json({ message: err.message }); 
  }
});

// Add members to group
app.put('/api/groups/:groupId/add-members', async (req, res) => {
  try {
    const { groupId } = req.params;
    const { newMembers, addedBy } = req.body;

    if (!mongoose.Types.ObjectId.isValid(groupId)) {
      return res.status(400).json({ message: "Invalid group ID" });
    }

    if (!newMembers || !Array.isArray(newMembers) || newMembers.length === 0) {
      return res.status(400).json({ message: "No members to add" });
    }

    for (const id of newMembers) {
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: `Invalid member ID: ${id}` });
      }
    }

    const group = await Group.findById(groupId);
    if (!group) return res.status(404).json({ message: "Group not found" });

    const existingMembers = group.members.map(m => m.toString());
    const uniqueNewMembers = newMembers.filter(mId => !existingMembers.includes(mId));

    if (uniqueNewMembers.length === 0) {
      return res.status(400).json({ message: "All members already in group" });
    }

    group.members = [...group.members, ...uniqueNewMembers];
    await group.save();
    await group.populate('members', 'name _id');

    uniqueNewMembers.forEach(memberId => {
      const memberSocketId = connectedUsers.get(memberId);
      if (memberSocketId) {
        const memberSocket = io.sockets.sockets.get(memberSocketId);
        if (memberSocket) memberSocket.join(groupId);
      }
      io.to(memberId).emit("added_to_group", { groupId, groupName: group.name });
    });

    group.members.forEach(mId => {
      io.to(mId.toString()).emit("group_members_updated", {
        groupId: group._id,
        newMembers: uniqueNewMembers,
        allMembers: group.members,
        updatedBy: addedBy
      });
    });

    const addedNames = await User.find({ _id: { $in: uniqueNewMembers } }, 'name');
const systemMessage = new Message({
  channel: groupId,
  isPrivate: false,
  sender: "System",
  senderId: null,  // ✅ changed
  text: `${addedNames.map(n => n.name).join(', ')} added to the group`,
  isSystemMessage: true,
  timestamp: new Date(),
  status: 'sent'
});
    await systemMessage.save();
    io.to(groupId).emit("receive_message", systemMessage);

    res.json({ message: "Members added successfully", group, addedMembers: uniqueNewMembers });
  } catch (err) {
    console.error("Add members error:", err);
    res.status(500).json({ message: err.message });
  }
});

// Remove member from group
app.delete('/api/groups/:groupId/remove-member', async (req, res) => {
  try {
    const { groupId } = req.params;
    const { memberId, removedBy } = req.query;

    if (!mongoose.Types.ObjectId.isValid(groupId) || !mongoose.Types.ObjectId.isValid(memberId)) {
      return res.status(400).json({ message: "Invalid ID format" });
    }

    const group = await Group.findById(groupId);
    if (!group) return res.status(404).json({ message: "Group not found" });

    if (group.createdBy.toString() !== removedBy) {
      return res.status(403).json({ message: "Only group creator can remove members" });
    }

    if (memberId === group.createdBy.toString()) {
      return res.status(400).json({ message: "Cannot remove group creator" });
    }

    group.members = group.members.filter(m => m.toString() !== memberId);
    await group.save();

    const memberSocketId = connectedUsers.get(memberId);
    if (memberSocketId) {
      const memberSocket = io.sockets.sockets.get(memberSocketId);
      if (memberSocket) memberSocket.leave(groupId);
    }

    io.to(memberId).emit("removed_from_group", {
      groupId: group._id,
      groupName: group.name
    });

    group.members.forEach(mId => {
      io.to(mId.toString()).emit("group_members_updated", {
        groupId: group._id,
        removedMember: memberId,
        allMembers: group.members,
        updatedBy: removedBy
      });
    });

    const systemMessage = new Message({
      channel: groupId,
      isPrivate: false,
      sender: "System",
      senderId: null,
      text: `A member was removed from the group`,
      isSystemMessage: true,
      timestamp: new Date(),
      status: 'sent'
    });
    await systemMessage.save();
    io.to(groupId).emit("receive_message", systemMessage);

    res.json({ message: "Member removed successfully", group });
  } catch (err) {
    console.error("Remove member error:", err);
    res.status(500).json({ message: err.message });
  }
});

// Leave group (for non-creators)
app.post('/api/groups/:groupId/leave', async (req, res) => {
  try {
    const { groupId } = req.params;
    const { userId } = req.body;

    if (!mongoose.Types.ObjectId.isValid(groupId) || !mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: "Invalid ID format" });
    }

    const group = await Group.findById(groupId);
    if (!group) return res.status(404).json({ message: "Group not found" });

    if (group.createdBy.toString() === userId) {
      return res.status(400).json({ message: "Creator cannot leave, delete group instead" });
    }

    group.members = group.members.filter(m => m.toString() !== userId);
    await group.save();

    const userSocketId = connectedUsers.get(userId);
    if (userSocketId) {
      const userSocket = io.sockets.sockets.get(userSocketId);
      if (userSocket) userSocket.leave(groupId);
    }

    io.to(userId).emit("left_group", { groupId, groupName: group.name });

    group.members.forEach(mId => {
      io.to(mId.toString()).emit("group_members_updated", {
        groupId: group._id,
        leftMember: userId,
        allMembers: group.members
      });
    });

    const systemMessage = new Message({
      channel: groupId,
      isPrivate: false,
      sender: "System",
      senderId: null,
      text: `A member left the group`,
      isSystemMessage: true,
      timestamp: new Date(),
      status: 'sent'
    });
    await systemMessage.save();
    io.to(groupId).emit("receive_message", systemMessage);

    res.json({ message: "Left group successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.delete('/api/groups/:groupId', async (req, res) => {
  try {
    const { groupId } = req.params;
    const { userId } = req.query;

    if (!mongoose.Types.ObjectId.isValid(groupId)) {
      return res.status(400).json({ message: "Invalid group ID" });
    }

    const group = await Group.findById(groupId);
    if (!group) return res.status(404).json({ message: "Group not found" });

    if (group.createdBy.toString() !== userId) {
      return res.status(403).json({ message: "Not authorized to delete this group" });
    }

    group.members.forEach(mId => {
      io.to(mId.toString()).emit("group_deleted", { groupId, groupName: group.name });
    });

    await Group.findByIdAndDelete(groupId);
    await Message.deleteMany({ channel: groupId });

    res.json({ message: "Group deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 3. Chat History with Pagination
app.get('/api/chat/history', async (req, res) => {
  try {
    const { type, id, userId, page = 1, limit = 50 } = req.query;
    
    if (!mongoose.Types.ObjectId.isValid(userId) || (type === 'private' && !mongoose.Types.ObjectId.isValid(id))) {
      return res.status(400).json({ message: "Invalid ID format" });
    }

    let query = {};
    if (type === 'private') {
      query = {
        isPrivate: true,
        $or: [
          { senderId: userId, recipientId: id },
          { senderId: id, recipientId: userId }
        ]
      };
    } else {
      query = { channel: id, isPrivate: false };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const history = await Message.find(query)
      .sort({ timestamp: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate('senderId', 'name role')
      .lean();

    res.json(history.reverse());
  } catch (err) { 
    res.status(500).json({ message: err.message }); 
  }
});

// 4. Pinned Messages
app.get('/api/chat/pinned/:chatId', async (req, res) => {
  try {
    const { chatId } = req.params;
    
    const pinned = await Message.find({
      channel: chatId,
      pinned: true
    })
    .sort({ pinnedAt: -1 })
    .populate('pinnedBy', 'name')
    .lean();
    
    res.json(pinned);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post('/api/chat/pin', async (req, res) => {
  try {
    const { messageId, chatId, pinnedBy } = req.body;

    if (!mongoose.Types.ObjectId.isValid(messageId) || !mongoose.Types.ObjectId.isValid(pinnedBy)) {
      return res.status(400).json({ message: "Invalid ID" });
    }

    const pinCount = await Message.countDocuments({ channel: chatId, pinned: true });
    if (pinCount >= 3) {
      return res.status(400).json({ message: "Maximum 3 pinned messages allowed" });
    }

    await Message.findByIdAndUpdate(messageId, {
      pinned: true,
      pinnedBy,
      pinnedAt: new Date()
    });

    io.to(chatId).emit("message_pinned", { messageId, pinnedBy });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post('/api/chat/unpin', async (req, res) => {
  try {
    const { messageId, chatId } = req.body;
    
    if (!mongoose.Types.ObjectId.isValid(messageId)) {
      return res.status(400).json({ message: "Invalid message ID" });
    }

    await Message.findByIdAndUpdate(messageId, {
      pinned: false,
      $unset: { pinnedBy: 1, pinnedAt: 1 }
    });

    io.to(chatId).emit("message_unpinned", { messageId });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Unread Counts
app.get('/api/chat/unread/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: "Invalid user ID" });
    }

    const userGroups = await Group.find({ members: userId }, '_id');
    const groupIds = userGroups.map(g => g._id.toString());

    const unreadCounts = await Message.aggregate([
      {
        $match: {
          $or: [
            { 
              isPrivate: true, 
              recipientId: new mongoose.Types.ObjectId(userId),
              status: { $ne: 'read' }
            },
            {
              isPrivate: false,
              senderId: { $ne: new mongoose.Types.ObjectId(userId) },
              channel: { $in: groupIds },
              status: { $ne: 'read' }
            }
          ]
        }
      },
      {
        $group: {
          _id: {
            $cond: [
              { $eq: ["$isPrivate", true] },
              "$senderId",
              "$channel"
            ]
          },
          count: { $sum: 1 }
        }
      }
    ]);

    const counts = {};
    unreadCounts.forEach(item => {
      counts[item._id.toString()] = item.count;
    });

    res.json(counts);
  } catch (err) {
    console.error("Unread count error:", err);
    res.status(500).json({ message: err.message });
  }
});

// Bulk send API (fallback)
app.post('/api/chat/bulk-send', async (req, res) => {
  try {
    const { senderId, recipientIds, text } = req.body;
    
    if (!recipientIds || !Array.isArray(recipientIds) || recipientIds.length === 0) {
      return res.status(400).json({ message: "No recipients specified" });
    }

    const messages = recipientIds.map(recipientId => ({
      text,
      senderId,
      senderName: req.body.senderName || 'Unknown',
      recipientId,
      isPrivate: true,
      status: 'sent',
      timestamp: new Date()
    }));

    const saved = await Message.insertMany(messages);
    
    saved.forEach(msg => {
      io.to(msg.recipientId.toString()).emit("receive_message", msg);
    });

    res.json({ sent: saved.length });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 5. File Upload
app.post('/api/chat/upload', upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ message: "No file uploaded" });
  
  res.json({
    url: `http://localhost:5000/uploads/${req.file.filename}`,
    name: req.file.originalname,
    fileType: req.file.mimetype,
    size: req.file.size
  });
});

// 6. Module Routes
app.use('/api/auth', authRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/tasks', taskRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date(),
    connections: connectedUsers.size
  });
});

// --- DB & SERVER START ---
const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log("✅ MongoDB Connected");
    server.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
      console.log(`📁 Uploads directory: ${uploadDir}`);
    });
  })
  .catch((err) => {
    console.error("❌ MongoDB Connection Error:", err);
    process.exit(1);
  });

process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  server.close(() => {
    console.log('Server closed');
    mongoose.connection.close(false, () => {
      console.log('MongoDB connection closed');
      process.exit(0);
    });
  });
});