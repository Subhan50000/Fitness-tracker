const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const startReminderScheduler = require("./utils/reminderScheduler");

// Env load karo
dotenv.config();

// DB connect karo
connectDB();

const app = express();

// ── Middleware ──
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true,
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));


// ── Request Logger (Development) ──
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

// ── Routes ──
app.use('/api/auth', require('./routes/auth'));
app.use('/api/workouts', require('./routes/workout'));
app.use('/api/nutrition', require('./routes/nutrition'));
app.use('/api/progress', require('./routes/progress'));
app.use('/api/admin', require('./routes/admin'));
app.use("/api/reminders", require("./routes/reminder"));
app.use("/api/reports", require("./routes/reports"));
app.use("/api/support", require("./routes/support"));

// ── Health Check ──
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK ✅', 
    message: 'Server Is Running',
    timestamp: new Date().toISOString(),
  });
});

// ── 404 Handler ──
app.use((req, res) => {
  res.status(404).json({ message: `Route ${req.url} nahi mila` });
});

// ── Global Error Handler ──
app.use((err, req, res, next) => {
  console.error('Global Error:', err.stack);
  res.status(500).json({ 
    message: 'Server error aaya',
    error: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
  });
});

const PORT = process.env.PORT || 5000;

const http = require("http");
const { Server } = require("socket.io");

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000",
    credentials: true
  }
});

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

app.set("io", io);
startReminderScheduler(io);

server.listen(PORT, () => {
  console.log(`🚀 Server running on ${PORT}`);
});