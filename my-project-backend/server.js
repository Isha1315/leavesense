require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const leaveRoutes = require('./routes/leaveRoutes');

const app = express();

connectDB();

// Origins that are allowed to call this API.
// CLIENT_URL can hold one address, or several separated by commas.
const allowedOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map((url) => url.trim())
  .filter(Boolean);

const corsOptions = {
  origin: (origin, callback) => {
    // Requests with no origin (Postman, server-to-server) are allowed
    if (!origin) return callback(null, true);

    // Your deployed frontend
    if (allowedOrigins.includes(origin)) return callback(null, true);

    // Local development on any port (http://localhost:5173, etc.)
    if (/^http:\/\/localhost:\d+$/.test(origin)) return callback(null, true);

    // Anything else: no CORS headers, so the browser blocks it
    return callback(null, false);
  },
};

app.use(cors(corsOptions));
app.use(express.json());


app.get('/', (req, res) => {
  res.send('API is running...');
});

app.use('/api/auth', authRoutes);
app.use('/api/leaves', leaveRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});