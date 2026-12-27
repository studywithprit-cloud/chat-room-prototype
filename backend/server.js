const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const { Server } = require("socket.io");
const User = require("./models/User");

function createServer(secret, lookup=id=>User.findById(id).select("username")) {
  if (!secret) throw new Error("JWT_SECRET is required");
  const app = express();
  app.locals.signingKey = secret;
  const origin = process.env.FRONTEND_ORIGIN || "http://localhost:5173";
  app.use(cors({origin}));
  app.use(express.json({limit:"16kb"}));
  app.use("/api/auth", require("./routes/authRoutes"));
  const server = require("node:http").createServer(app);
  const io = new Server(server,{cors:{origin}});
  io.use(async (socket,next)=>{
    try {
      const {id,exp} = jwt.verify(socket.handshake.auth.token,secret);
      const user = await lookup(id);
      if (!user || !exp) throw Error();
      socket.data.name = user.username;
      socket.data.expires = exp;
      next();
    } catch { next(new Error("Sign in again")); }
  });
  io.on("connection",socket=>{
    socket.on("send-message",payload=>{
      if (socket.data.expires <= Date.now()/1000) return socket.disconnect();
      const text = typeof payload?.text === "string" ? payload.text.trim() : "";
      if (!text || text.length>1000) {
        socket.emit("message-error","Enter 1 to 1000 characters.");
        return;
      }
      io.emit("receive-message",{username:socket.data.name,text});
    });
    const timer = setTimeout(()=>socket.disconnect(), Math.max(0,socket.data.expires*1000-Date.now()));
    socket.on("disconnect",()=>clearTimeout(timer));
  });
  return server;
}
module.exports = createServer;
if (require.main === module) {
  require("dotenv").config();
  const server = createServer(process.env.JWT_SECRET);
  mongoose.connect(process.env.MONGO_URI).then(()=>server.listen(process.env.PORT || 5000,"127.0.0.1"))
    .catch(()=>{ console.error("Database unavailable. Check MONGO_URI."); process.exitCode=1; });
}
