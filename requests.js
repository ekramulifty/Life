const express = require('express');
const router = express.Router();
const EmergencyRequest = require('../models/EmergencyRequest');
const { protect, hospitalOnly } = require('../middleware/auth');

// @POST /api/requests - Hospital posts emergency request
router.post('/', protect, hospitalOnly, async (req, res) => {
  try {
    const { patientName, bloodGroup, unitsNeeded, urgency, notes } = req.body;
    if (!patientName || !bloodGroup || !unitsNeeded) {
      return res.status(400).json({ success: false, message: 'সব তথ্য পূরণ করুন।' });
    }

    const request = await EmergencyRequest.create({
      hospital: req.user._id,
      hospitalName: req.user.hospitalName || req.user.name,
      patientName, bloodGroup, unitsNeeded, urgency, notes,
      statusHistory: [{ status: 'pending', updatedBy: req.user._id, note: 'Request created' }]
    });

    res.status(201).json({ success: true, message: '🚨 জরুরি রিকোয়েস্ট পাঠানো হয়েছে!', data: request });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @GET /api/requests - Get requests for hospital or all (admin)
router.get('/', protect, async (req, res) => {
  try {
    let filter = {};
    if (req.user.role === 'hospital') filter.hospital = req.user._id;
    else if (req.user.role === 'donor') filter.status = { $in: ['pending', 'accepted'] }; // Donors see active requests

    const requests = await EmergencyRequest.find(filter).sort({ createdAt: -1 }).lean();
    res.json({ success: true, data: requests });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @GET /api/requests/active - Active requests (public for donors to see)
router.get('/active', async (req, res) => {
  try {
    const requests = await EmergencyRequest.find({ status: { $in: ['pending', 'accepted'] } })
      .select('hospitalName patientName bloodGroup unitsNeeded urgency status createdAt')
      .sort({ urgency: -1, createdAt: -1 })
      .limit(20)
      .lean();
    res.json({ success: true, data: requests });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @PUT /api/requests/:id/cancel - Hospital cancels their own request
router.put('/:id/cancel', protect, hospitalOnly, async (req, res) => {
  try {
    const request = await EmergencyRequest.findOne({ _id: req.params.id, hospital: req.user._id });
    if (!request) return res.status(404).json({ success: false, message: 'রিকোয়েস্ট পাওয়া যায়নি।' });
    if (request.status === 'completed') return res.status(400).json({ success: false, message: 'সম্পন্ন রিকোয়েস্ট বাতিল করা যাবে না।' });

    request.status = 'cancelled';
    request.statusHistory.push({ status: 'cancelled', updatedBy: req.user._id, note: 'Cancelled by hospital' });
    await request.save();
    res.json({ success: true, message: 'রিকোয়েস্ট বাতিল হয়েছে।' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;