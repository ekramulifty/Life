const express = require('express');
const router = express.Router();
const User = require('../models/User');
const BloodInventory = require('../models/BloodInventory');
const EmergencyRequest = require('../models/EmergencyRequest');
const { protect, adminOnly } = require('../middleware/auth');

// All admin routes require login + admin role
router.use(protect, adminOnly);

// @GET /api/admin/dashboard
router.get('/dashboard', async (req, res) => {
  try {
    const totalDonors = await User.countDocuments({ role: 'donor' });
    const totalHospitals = await User.countDocuments({ role: 'hospital' });
    const totalRequests = await EmergencyRequest.countDocuments();
    const pendingRequests = await EmergencyRequest.countDocuments({ status: 'pending' });
    const inventory = await BloodInventory.find().select('-transactions').lean();

    const recentDonors = await User.find({ role: 'donor' })
      .select('name bloodGroup area totalDonations createdAt')
      .sort({ createdAt: -1 })
      .limit(5)
      .lean();

    res.json({
      success: true,
      data: {
        stats: { totalDonors, totalHospitals, totalRequests, pendingRequests },
        inventory,
        recentDonors
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @GET /api/admin/donors
router.get('/donors', async (req, res) => {
  try {
    const { bloodGroup, area, name } = req.query;
    const filter = { role: 'donor' };
    if (bloodGroup) filter.bloodGroup = bloodGroup;
    if (area) filter.area = { $regex: area, $options: 'i' };
    if (name) filter.name = { $regex: name, $options: 'i' };

    const donors = await User.find(filter).select('-password').lean();
    res.json({ success: true, data: donors });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @GET /api/admin/hospitals
router.get('/hospitals', async (req, res) => {
  try {
    const hospitals = await User.find({ role: 'hospital' }).select('-password').lean();
    res.json({ success: true, data: hospitals });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @DELETE /api/admin/user/:id
router.delete('/user/:id', async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'ব্যবহারকারী মুছে ফেলা হয়েছে।' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @PUT /api/admin/inventory/:bloodGroup
router.put('/inventory/:bloodGroup', async (req, res) => {
  try {
    const { bags, action, reason } = req.body;
    const inv = await BloodInventory.findOne({ bloodGroup: req.params.bloodGroup });
    if (!inv) return res.status(404).json({ success: false, message: 'ইনভেন্টরি পাওয়া যায়নি।' });

    if (action === 'add') {
      inv.bags += bags;
      inv.transactions.push({ type: 'add', quantity: bags, reason: reason || 'Admin add', performedBy: req.user._id });
    } else if (action === 'deduct') {
      if (inv.bags < bags) return res.status(400).json({ success: false, message: 'পর্যাপ্ত রক্ত নেই।' });
      inv.bags -= bags;
      inv.transactions.push({ type: 'deduct', quantity: bags, reason: reason || 'Admin deduct', performedBy: req.user._id });
    } else {
      inv.bags = bags;
    }

    inv.lastUpdated = new Date();
    await inv.save();
    res.json({ success: true, message: 'ইনভেন্টরি আপডেট হয়েছে।', data: inv });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @GET /api/admin/requests
router.get('/requests', async (req, res) => {
  try {
    const requests = await EmergencyRequest.find().sort({ createdAt: -1 }).lean();
    res.json({ success: true, data: requests });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @PUT /api/admin/requests/:id/status
router.put('/requests/:id/status', async (req, res) => {
  try {
    const { status, note } = req.body;
    const request = await EmergencyRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ success: false, message: 'রিকোয়েস্ট পাওয়া যায়নি।' });

    request.status = status;
    request.statusHistory.push({ status, updatedBy: req.user._id, note: note || '' });
    if (status === 'completed') request.resolvedAt = new Date();
    await request.save();

    res.json({ success: true, message: 'স্ট্যাটাস আপডেট হয়েছে।', data: request });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;