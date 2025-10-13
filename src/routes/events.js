const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Event = require('../models/Event');
const User = require('../models/User'); 

// GET all events (public, with search, date range, and archive filters)
router.get('/', async (req, res) => {
  const { search, startDate, endDate, archived } = req.query;
  let query = {};

  if (search) query.$text = { $search: search };
  if (startDate || endDate) {
    query.startDate = {};
    if (startDate) query.startDate.$gte = new Date(startDate);
    if (endDate) query.startDate.$lte = new Date(endDate);
  }
  if (archived !== undefined) query.isArchived = archived === 'true';

  try {
    const events = await Event.find(query).sort({ startDate: 1 });
    res.json(events);
  } catch (err) {
    console.error('Event fetch error:', err);
    res.status(500).json({ msg: 'Server error' });
  }
});

// POST new event (admin only)
router.post('/', auth, async (req, res) => {
  const { title, description, startDate, endDate, location, allDay } = req.body;

  if (!title || !startDate) {
    return res.status(400).json({ msg: 'Required fields: title, startDate' });
  }

  try {
    // Fetch user from database to get their name
    const user = await User.findById(req.user.userId || req.user.id);

    if (!user) {
      return res.status(404).json({ msg: 'User not found' });
    }

    const newEvent = new Event({
      title,
      description,
      startDate: new Date(startDate),
      endDate: endDate ? new Date(endDate) : undefined,
      location,
      allDay,
      author: user.name || user.email || 'Unknown',
    });

    await newEvent.save();
    res.status(201).json(newEvent);
  } catch (err) {
    console.error('Event creation error:', err);
    res.status(500).json({ msg: 'Server error', error: err.message });
  }
});

// PUT update event (admin only)
router.put('/:id', auth, async (req, res) => {
  try {
    const event = await Event.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!event) return res.status(404).json({ msg: 'Event not found' });
    res.json(event);
  } catch (err) {
    console.error('Event update error:', err);
    res.status(500).json({ msg: 'Server error' });
  }
});

// DELETE event (admin only)
router.delete('/:id', auth, async (req, res) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) return res.status(404).json({ msg: 'Event not found' });
    res.json({ msg: 'Event deleted' });
  } catch (err) {
    console.error('Event deletion error:', err);
    res.status(500).json({ msg: 'Server error' });
  }
});

// POST RSVP to event (authenticated users)
router.post('/:id/rsvp', auth, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ msg: 'Event not found' });
    event.attendees = event.attendees || [];
    if (event.attendees.includes(req.user.id)) {
      return res.status(400).json({ msg: 'Already attending' });
    }
    event.attendees.push(req.user.id);
    await event.save();
    res.json({ msg: 'RSVP successful', attendees: event.attendees.length });
  } catch (err) {
    console.error('RSVP error:', err);
    res.status(500).json({ msg: 'Server error' });
  }
});

module.exports = router;