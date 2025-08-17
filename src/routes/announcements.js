const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Announcement = require('../models/Announcement');

// GET all (public, with search/filter)
router.get('/', async (req, res) => {
  const { search, archived } = req.query;
  let query = {};
  if (search) query.$text = { $search: search }; // Add text index in MongoDB for better search
  if (archived !== undefined) query.isArchived = archived === 'true';
  try {
    const announcements = await Announcement.find(query).sort({ date: -1 });
    res.json(announcements);
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
});

// POST new (admin only)
router.post('/', auth, async (req, res) => {
  try {
    const newAnn = new Announcement(req.body);
    await newAnn.save();
    res.json(newAnn);
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
});

// PUT update (admin only)
router.put('/:id', auth, async (req, res) => {
  try {
    const ann = await Announcement.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!ann) return res.status(404).json({ msg: 'Not found' });
    res.json(ann);
  } catch (err) {
    res.status(500).json({ msg: 'Server errory' });
  }
});

// DELETE (admin only, or archive by setting isArchived: true)
router.delete('/:id', auth, async (req, res) => {
  try {
    await Announcement.findByIdAndDelete(req.params.id);
    res.json({ msg: 'Deleted' });
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
});

module.exports = router;