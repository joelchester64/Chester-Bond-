const express = require('express');
const app = express();
const server = require('http').createServer(app);
const io = require('socket.io')(server);
const mongoose = require('mongoose');
const cors = require('cors');
const { verifyTokenSocket } = require('./controllers/authController');

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

// MongoDB
mongoose.connect('mongodb://localhost/chesterbond', { useNewUrlParser: true, useUnifiedTopology: true });

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/friends', require('./routes/friends'));
app.use('/api/groups', require('./routes/groups'));

// ===== Socket.io =====
io.use(verifyTokenSocket);

io.on('connection', (socket) => {
  console.log('User connected', socket.userId);

  socket.on('message', require('./controllers/chatController').sendMessage(io, socket));
  socket.on('typing', require('./controllers/chatController').typing(io, socket));
  socket.on('stop-typing', require('./controllers/chatController').stopTyping(io, socket));
  socket.on('message-read', require('./controllers/chatController').messageRead(io, socket));

  socket.on('disconnect', () => console.log('User disconnected', socket.userId));
});

server.listen(3000, () => console.log('Server running on port 3000'));