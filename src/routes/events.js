const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Event = require('../models/Event');

// GET all events (public, with search, date range, and archive filters)
router.get('/', async (req, res) => {
  const { search, startDate, endDate, archived } = req.query;
  let query = {};

  // Text search for title or description
  if (search) query.$text = { $search: search }; // Requires text index on title/description in MongoDB

  // Date range filter for calendar
  if (startDate || endDate) {
    query.startDate = {};
    if (startDate) query.startDate.$gte = new Date(startDate);
    if (endDate) query.startDate.$lte = new Date(endDate);
  }

  // Archive filter
  if (archived !== undefined) query.isArchived = archived === 'true';

  try {
    const events = await Event.find(query).sort({ startDate: 1 }); // Sort by start date ascending
    res.json(events);
  } catch (err) {
    res.status(500).json({ msg: 'Server error does it work?' });
  }
});

//PUT REQUEST

router.post('/', auth, async (req, res) => {
  try {
    const newEvent = new Event(req.body);
    await newEvent.save();
    res.json(newEvent);
  } catch (err) {
    console.log('Error in POST /api/events:', err);
    res.status(500).json({ msg: 'Server error' });
  }
});

// PUT update event (admin only)
router.put('/:id', auth, async (req, res) => {
  try {
    const event = await Event.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!event) return res.status(404).json({ msg: 'Event not found' });
    res.json(event);
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
});

// DELETE event (admin only, or archive by setting isArchived: true)
router.delete('/:id', auth, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ msg: 'Event not found' });

    // Option: Soft delete by archiving
    // event.isArchived = true;
    // await event.save();

    await Event.findByIdAndDelete(req.params.id); // Hard delete
    res.json({ msg: 'Event deleted' });
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
});

module.exports = router;