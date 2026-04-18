const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const urlRoutes = require('./routes/urls');
const redirectRoutes = require('./routes/redirect');

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/snip-urlshortener';

// Middleware
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000'],
  credentials: true
}));
app.use(express.json());

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/urls', urlRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Redirect route (must be last — catches /:shortCode)
app.use('/', redirectRoutes);

// Try connecting to local MongoDB first, fallback to in-memory
async function startServer() {
  let connected = false;

  // Try local MongoDB first
  try {
    await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 3000 });
    console.log('✓ Connected to local MongoDB');
    connected = true;
  } catch (err) {
    console.log('⚠ Local MongoDB not available, starting in-memory MongoDB...');
  }

  // Fallback to in-memory MongoDB
  if (!connected) {
    try {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      const mongod = await MongoMemoryServer.create();
      const uri = mongod.getUri();
      await mongoose.connect(uri);
      console.log('✓ Connected to in-memory MongoDB');
      console.log('  Note: Data will be lost when the server stops.');
    } catch (err) {
      console.error('✗ Failed to start database:', err.message);
      process.exit(1);
    }
  }

  app.listen(PORT, () => {
    console.log(`✓ Server running on http://localhost:${PORT}`);
  });
}

startServer();
