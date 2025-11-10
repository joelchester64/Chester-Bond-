const Message = require('../models/Message');
const User = require('../models/User');
const Group = require('../models/Group');

exports.getFriends = async (req,res)=>{
  const user = await User.findById(req.user.userId).populate('friends');
  res.json({ friends: user.friends });
};

exports.getGroups = async (req,res)=>{
  const groups = await Group.find({ members: req.user.userId });
  res.json({ groups });
};

// Socket.io Handlers
exports.sendMessage = (io,socket) => async (msg)=>{
  const message = new Message({
    text: msg.text,
    sender: socket.userId,
    receiver: msg.receiverId || null,
    group: msg.groupId || null,
    status:'sent'
  });
  await message.save();
  io.emit('message', message);
};

exports.typing = (io,socket) => ({ chatType, chatId })=>{
  socket.broadcast.emit('typing',{ chatType, chatId, userId: socket.userId });
};

exports.stopTyping = (io,socket) => ({ chatType, chatId })=>{
  socket.broadcast.emit('stop-typing',{ chatType, chatId, userId: socket.userId });
};

exports.messageRead = (io,socket) => async (messageId)=>{
  const message = await Message.findById(messageId);
  if(message){
    message.status = 'read';
    await message.save();
    io.emit('message-updated', message);
  }
};