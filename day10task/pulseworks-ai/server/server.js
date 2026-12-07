const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const taskRoutes = require('./routes/taskRoutes');

// Load environment variables from .env file
dotenv.config();

// Connect to MongoDB only when running server directly (not during Jest tests)
if (require.main === module) {
  connectDB();
}

const app = express();

// Enable Cross-Origin Resource Sharing so React can call this API
app.use(cors());

// Parse incoming JSON request bodies
app.use(express.json());

// Basic health check route to confirm the server is working
app.get('/', (req, res) => {
  res.json({ message: 'PulseWorks AI API is running' });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);

// Fallback error handler for unexpected server errors
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong on the server' });
});

const PORT = process.env.PORT || 5000;

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

module.exports = app;
