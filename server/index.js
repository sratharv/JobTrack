require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const authRoutes = require('./routes/auth');
const applicationRoutes = require('./routes/applications');
const { notFound, errorHandler } = require('./middleware/error');

const app = express();
const CLIENT_DIR = path.join(__dirname, '..', 'client');

app.use(cors());
app.use(express.json());

// ---- REST API ----
app.get('/api/health', (req, res) => res.json({ status: 'ok', time: new Date().toISOString() }));
app.use('/api/auth', authRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api', notFound);

// ---- React frontend (served as static files, no build step needed) ----
app.use(express.static(CLIENT_DIR));
app.get('*', (req, res) => res.sendFile(path.join(CLIENT_DIR, 'index.html')));

app.use(errorHandler);

const PORT = process.env.PORT || 5000;
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log('Job Application Tracker running -> http://localhost:' + PORT);
    if (!process.env.JWT_SECRET) console.log('(Using default JWT secret. Set JWT_SECRET in .env for real deployments.)');
  });
});
