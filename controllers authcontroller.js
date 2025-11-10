const User = require('../models/User');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

exports.register = async (req,res)=>{
  const errors = require('express-validator').validationResult(req);
  if(!errors.isEmpty()) return res.status(422).json({ errors: errors.array() });

  const { username,password } = req.body;
  const hashed = await bcrypt.hash(password,10);
  const user = new User({ username,password:hashed });
  await user.save();
  res.json({ message:'User registered' });
};

exports.login = async (req,res)=>{
  const { username,password } = req.body;
  const user = await User.findOne({ username });
  if(!user) return res.status(401).json({ message:'Invalid username or password' });
  const valid = await bcrypt.compare(password,user.password);
  if(!valid) return res.status(401).json({ message:'Invalid username or password' });

  const token = jwt.sign({ userId:user._id },'secret-key');
  res.json({ token,userId:user._id });
};

exports.verifyToken = (req,res,next)=>{
  const token = req.headers.authorization?.split(' ')[1];
  if(!token) return res.status(401).send();
  try{
    req.user = jwt.verify(token,'secret-key');
    next();
  }catch{ return res.status(401).send(); }
};

// Socket.io authentication
exports.verifyTokenSocket = (socket,next)=>{
  const token = socket.handshake.auth.token;
  if(!token) return next(new Error("Authentication error"));
  try{ const decoded = jwt.verify(token,'secret-key'); socket.userId=decoded.userId; next(); }
  catch(e){ next(new Error("Authentication error")); }
};