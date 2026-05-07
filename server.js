require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const connectDB = require('./config/db');
const User = require('./models/User');
const BloodInventory = require('./models/BloodInventory');

const app = express();

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || '*',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve frontend static files
app.use(express.static(path.join(__dirname, '../frontend')));

// API Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/donors', require('./routes/donors'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/requests', require('./routes/requests'));
app.use('/api/inventory', require('./routes/inventory'));

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok', message: '🩸 LifeFlow API is running!' }));

// Seed admin and inventory on startup
const seedAdmin = async () => {
  try {
    // Seed blood inventory
    await BloodInventory.seedInitial();
    console.log('✅ Blood inventory seeded');

    // Create admin if not exists
    const adminExists = await User.findOne({ role: 'admin' });
    if (!adminExists) {
      await User.create({
        name: 'Admin',
        email: process.env.ADMIN_EMAIL || 'admin@lifeflow.bd',
        phone: '01700000000',
        password: process.env.ADMIN_PASSWORD || 'Admin@1234',
        role: 'admin'
      });
      console.log('✅ Admin user created: ' + (process.env.ADMIN_EMAIL || 'admin@lifeflow.bd'));
      console.log('   Password: ' + (process.env.ADMIN_PASSWORD || 'Admin@1234'));
    }
  } catch (err) {
    console.error('Seed error:', err.message);
  }
};

// Serve frontend pages
app.get('/', (req, res) => res.sendFile(path.join(__dirname, '../frontend/index.html')));
app.get('/donor', (req, res) => res.sendFile(path.join(__dirname, '../frontend/pages/donor.html')));
app.get('/hospital', (req, res) => res.sendFile(path.join(__dirname, '../frontend/pages/hospital.html')));
app.get('/admin', (req, res) => res.sendFile(path.join(__dirname, '../frontend/pages/admin.html')));

const PORT = process.env.PORT || 5000;
app.listen(PORT, async () => {
  console.log(`\n🩸 LifeFlow Server running on http://localhost:${PORT}`);
  console.log(`📁 Frontend: http://localhost:${PORT}`);
  console.log(`🔧 Admin Panel: http://localhost:${PORT}/admin`);
  console.log(`🏥 Hospital Portal: http://localhost:${PORT}/hospital`);
  console.log(`❤️  Donor Portal: http://localhost:${PORT}/donor\n`);
  await seedAdmin();
});