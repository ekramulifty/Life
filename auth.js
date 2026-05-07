const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { generateToken, protect } = require('../middleware/auth');

// @POST /api/auth/register/donor
router.post('/register/donor', async (req, res) => {
  try {
    const { name, email, phone, password, bloodGroup, area } = req.body;
    if (!name || !email || !phone || !password || !bloodGroup || !area) {
      return res.status(400).json({ success: false, message: 'সব তথ্য পূরণ করুন।' });
    }
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ success: false, message: 'এই ইমেইল আগেই নিবন্ধিত।' });

    const donor = await User.create({ name, email, phone, password, bloodGroup, area, role: 'donor' });
    const token = generateToken(donor._id);
    res.status(201).json({
      success: true,
      message: 'রেজিস্ট্রেশন সফল!',
      token,
      user: { _id: donor._id, name: donor.name, email: donor.email, role: donor.role, bloodGroup: donor.bloodGroup, area: donor.area }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'সার্ভার এরর: ' + err.message });
  }
});

// @POST /api/auth/register/hospital
router.post('/register/hospital', async (req, res) => {
  try {
    const { name, email, phone, password, hospitalName, hospitalAddress, licenseNumber, area } = req.body;
    if (!name || !email || !phone || !password || !hospitalName) {
      return res.status(400).json({ success: false, message: 'সব তথ্য পূরণ করুন।' });
    }
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ success: false, message: 'এই ইমেইল আগেই নিবন্ধিত।' });

    const hospital = await User.create({
      name, email, phone, password, hospitalName, hospitalAddress, licenseNumber, area, role: 'hospital'
    });
    const token = generateToken(hospital._id);
    res.status(201).json({
      success: true,
      message: 'হাসপাতাল রেজিস্ট্রেশন সফল!',
      token,
      user: { _id: hospital._id, name: hospital.name, email: hospital.email, role: hospital.role, hospitalName: hospital.hospitalName }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'সার্ভার এরর: ' + err.message });
  }
});

// @POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ success: false, message: 'ইমেইল ও পাসওয়ার্ড দিন।' });

    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ success: false, message: 'ইমেইল বা পাসওয়ার্ড ভুল।' });

    const match = await user.matchPassword(password);
    if (!match) return res.status(401).json({ success: false, message: 'ইমেইল বা পাসওয়ার্ড ভুল।' });

    const token = generateToken(user._id);
    const eligibility = user.role === 'donor' ? user.checkEligibility() : null;

    res.json({
      success: true,
      message: 'লগইন সফল!',
      token,
      user: {
        _id: user._id, name: user.name, email: user.email, phone: user.phone,
        role: user.role, bloodGroup: user.bloodGroup, area: user.area,
        hospitalName: user.hospitalName, hospitalAddress: user.hospitalAddress,
        lastDonationDate: user.lastDonationDate, totalDonations: user.totalDonations,
        donationHistory: user.donationHistory, eligibility
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'সার্ভার এরর: ' + err.message });
  }
});

// @GET /api/auth/me
router.get('/me', protect, async (req, res) => {
  const user = await User.findById(req.user._id).select('-password');
  const eligibility = user.role === 'donor' ? user.checkEligibility() : null;
  res.json({ success: true, user: { ...user.toObject(), eligibility } });
});

module.exports = router;