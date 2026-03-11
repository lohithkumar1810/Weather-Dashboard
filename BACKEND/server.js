const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const weatherRoutes = require('./routes/weatherRoutes');
const connectDB = require('./config/db');

dotenv.config({ path: 'D:\\MONGODB_ATLAS_PROJECT\\BACKEND\\.env' });

const app = express();
const PORT = process.env.PORT || 5000;

// standard middleware
app.use(cors({ origin: ['http://localhost:5173'], credentials: true }));
app.use(express.json());

// trust proxy header and log client IP on every request
app.set('trust proxy', true);
app.use((req, res, next) => {
  const ip = req.ip || req.headers['x-forwarded-for'] || req.socket.remoteAddress;
  console.log('client IP:', ip);
  req.clientIp = ip;
  next();
});

// connect to Mongo – the helper will print the URI and either
// "MongoDB connected: …" or the error message.
connectDB();

app.use('/weather', weatherRoutes);

app.get('/', (req, res) => res.send('Weather Dashboard Backend API is running'));

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

module.exports = app;