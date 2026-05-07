const express = require('express');
const router = express.Router();
const User = require('../models/User');
const BloodInventory = require('../models/BloodInventory');
const { protect, adminOnly } = require('../middleware/auth');

// @GET /api/donors - Get all donors (public search)
router.get('/', async (req, res) => {
  try {
    const { bloodGroup, area, name } = req.query;
    const filter = { role: 'donor', isActive: true };
    if (bloodGroup) filter.bloodGroup = bloodGroup;
    if (area) filter.area = { $regex: area, $options: 'i' };
    if (name) filter.name = { $regex: name, $options: 'i' };

    const donors = await User.find(filter).select('-password -donationHistory').lean();

    // Attach eligibility info
    const now = Date.now();
    const result = donors.map(d => {
      let eligible = true, daysLeft = 0, nextDate = null;
      if (d.lastDonationDate) {
        const daysSince = Math.floor((now - new Date(d.lastDonationDate)) / (1000 * 60 * 60 * 24));
        eligible = daysSince >= 120;
        daysLeft = eligible ? 0 : 120 - daysSince;
        nextDate = new Date(d.lastDonationDate);
        nextDate.setDate(nextDate.getDate() + 120);
      }
      return { ...d, eligibility: { eligible, daysLeft, nextDate } };
    });

    res.json({ success: true, data: result });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @GET /api/donors/leaderboard
router.get('/leaderboard', async (req, res) => {
  try {
    const donors = await User.find({ role: 'donor', isActive: true, totalDonations: { $gt: 0 } })
      .select('name bloodGroup area totalDonations lastDonationDate')
      .sort({ totalDonations: -1 })
      .limit(20)
      .lean();
    res.json({ success: true, data: donors });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @POST /api/donors/donate - Record a donation
router.post('/donate', protect, async (req, res) => {
  try {
    const donor = await User.findById(req.user._id);
    if (donor.role !== 'donor') return res.status(400).json({ success: false, message: 'শুধুমাত্র ডোনাররা রক্ত দিতে পারেন।' });

    const eligibility = donor.checkEligibility();
    if (!eligibility.eligible) {
      return res.status(400).json({
        success: false,
        message: `আপনি এখনো যোগ্য নন। আর ${eligibility.daysLeft} দিন পরে আবার দিতে পারবেন।`,
        daysLeft: eligibility.daysLeft, nextDate: eligibility.nextDate
      });
    }

    const { hospitalName } = req.body;
    const certId = 'CERT-' + Date.now() + '-' + Math.random().toString(36).substr(2, 6).toUpperCase();
    const donationDate = new Date();

    donor.lastDonationDate = donationDate;
    donor.totalDonations += 1;
    donor.isEligible = false;
    donor.donationHistory.push({ date: donationDate, hospital: hospitalName || 'Unknown', certificateId: certId });

    await donor.save();

    // Update blood inventory
    await BloodInventory.findOneAndUpdate(
      { bloodGroup: donor.bloodGroup },
      {
        $inc: { bags: 1 },
        $set: { lastUpdated: new Date() },
        $push: { transactions: { type: 'add', quantity: 1, reason: 'Donation by ' + donor.name, performedBy: donor._id } }
      }
    );

    res.json({
      success: true,
      message: '🎉 রক্তদান সফলভাবে রেকর্ড হয়েছে!',
      certificateId: certId,
      donorName: donor.name,
      bloodGroup: donor.bloodGroup,
      donationDate,
      totalDonations: donor.totalDonations
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @GET /api/donors/:id - Get single donor profile
router.get('/:id', protect, async (req, res) => {
  try {
    const donor = await User.findById(req.params.id).select('-password');
    if (!donor) return res.status(404).json({ success: false, message: 'ডোনার পাওয়া যায়নি।' });
    const eligibility = donor.checkEligibility();
    res.json({ success: true, data: { ...donor.toObject(), eligibility } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @DELETE /api/donors/:id - Admin delete donor
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'ডোনার মুছে ফেলা হয়েছে।' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;