const express = require('express');
const router = express.Router();
const BloodInventory = require('../models/BloodInventory');
const User = require('../models/User');

// @GET /api/inventory - Public blood stock
router.get('/', async (req, res) => {
  try {
    const inventory = await BloodInventory.find().select('-transactions').lean();
    const groups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
    const now = Date.now();

    // Count eligible donors per group
    const donors = await User.find({ role: 'donor', isActive: true }).select('bloodGroup lastDonationDate').lean();
    const eligibleCounts = {};
    donors.forEach(d => {
      const eligible = !d.lastDonationDate || Math.floor((now - new Date(d.lastDonationDate)) / 86400000) >= 120;
      if (eligible) eligibleCounts[d.bloodGroup] = (eligibleCounts[d.bloodGroup] || 0) + 1;
    });

    const result = groups.map(group => {
      const inv = inventory.find(i => i.bloodGroup === group) || { bloodGroup: group, bags: 0 };
      return { ...inv, eligibleDonors: eligibleCounts[group] || 0 };
    });

    res.json({ success: true, data: result });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;