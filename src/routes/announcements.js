const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Announcement = require('../models/Announcement');

// GET all (public, with search/filter)
router.get('/', async (req, res) => {
  const { search, archived } = req.query;
  let query = {};
  console.log('Search query params:', { search, archived }); // Debug log
  if (search) {
    console.log('Attempting text search for:', search); // Debug log
    query.$text = { $search: search };
  }
  if (archived !== undefined) query.isArchived = archived === 'true';
  try {
    console.log('Executing query:', query); // Debug log
    const announcements = await Announcement.find(query).sort({ date: -1 });
    res.json(announcements);
  } catch (err) {
    console.error('Announcement search error:', err.message, err.stack); // Detailed log
    res.status(500).json({ msg: 'Server error', error: err.message });
  }
});

// POST new (admin only)
router.post('/', auth, async (req, res) => {
  const { title, content } = req.body; 
  const author = req.user.name;
  if (!title || !content) {
    return res.status(400).json({ msg: 'Title and content are required' });
  }
  try {
    const newAnn = new Announcement({
      title,
      content,
      author, 
      date: new Date(), 
      isArchived: false,
    });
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