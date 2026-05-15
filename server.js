const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const morgan = require('morgan'); // ✅ move here

dotenv.config();

const app = express();

// ===== MIDDLEWARE =====
app.use(morgan('dev')); // logs every request
app.use(cors());
app.use(express.json());

// ===== STATIC FILES =====
app.use('/uploads', express.static('uploads'));

// ===== ROUTES =====
app.get('/', (req, res) => {
  res.json({
    message: 'SnapKYC API Running'
  });
});
app.use('/uploads', express.static('uploads'));
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/kyc', require('./routes/kycRoutes'));

// ===== START SERVER =====
const PORT = process.env.PORT || 5000;

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
});