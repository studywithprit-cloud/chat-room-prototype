const express = require('express');
const router = express.Router();
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Register
router.use((req,res,next)=>{
  const {email,password,username} = req.body || {};
  if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      typeof password !== "string" || !password || Buffer.byteLength(password)>72 ||
      (req.path.toLowerCase().replace(/\/+$/, "") === "/register" && (typeof username !== "string" ||
       !username.trim() || username.length>40 || password.length<8))) {
    return res.status(400).json({message:"Use a valid email, username and password of at least 8 characters."});
  }
  next();
});

router.post('/register', async (req, res) => {
  const { username, email, password } = req.body;
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({ username, email, password: hashedPassword });
    res.status(201).json({id:user.id, username:user.username});
  } catch (err) {
    res.status(400).json({message:"Check the details or choose another username."});
  }
});

// Login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ message: 'Invalid credentials' });

    const token = jwt.sign({ id: user._id }, req.app.locals.signingKey, {expiresIn:"2h"});
    res.status(200).json({ token, user: { id: user._id, username: user.username } });
  } catch (err) {
    res.status(500).json({message:"Sign in unavailable."});
  }
});

module.exports = router;
