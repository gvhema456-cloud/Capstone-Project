import express from 'express';
import StudySession from '../models/StudySession.js';
import auth from '../middleware/auth.js';

const router = express.Router();
router.use(auth);

router.get('/', async (req, res) => {
  try {
    const sessions = await StudySession.find({ user: req.userId }).sort({ studyDate: 1, reminderTime: 1 });
    res.json(sessions);
  } catch (error) { res.status(500).json({ message: 'Could not fetch sessions.', error: error.message }); }
});

router.post('/', async (req, res) => {
  try {
    const { subject, topic, studyDate, duration, reminderTime } = req.body;
    if (!subject?.trim() || !topic?.trim() || !studyDate || !duration || !reminderTime) return res.status(400).json({ message: 'Please complete every field.' });
    if (Number(duration) <= 0) return res.status(400).json({ message: 'Duration must be greater than zero.' });
    const session = await StudySession.create({ subject, topic, studyDate, duration: Number(duration), reminderTime, user: req.userId });
    res.status(201).json(session);
  } catch (error) { res.status(400).json({ message: 'Could not create session. Check the entered values.', error: error.message }); }
});

router.put('/:id', async (req, res) => {
  try {
    const allowed = ['subject', 'topic', 'studyDate', 'duration', 'reminderTime', 'status'];
    const updates = Object.fromEntries(Object.entries(req.body).filter(([key]) => allowed.includes(key)));
    if (updates.duration !== undefined && Number(updates.duration) <= 0) return res.status(400).json({ message: 'Duration must be greater than zero.' });
    const session = await StudySession.findOneAndUpdate({ _id: req.params.id, user: req.userId }, updates, { new: true, runValidators: true });
    if (!session) return res.status(404).json({ message: 'Study session not found.' });
    res.json(session);
  } catch (error) { res.status(400).json({ message: 'Could not update session.', error: error.message }); }
});

router.delete('/:id', async (req, res) => {
  try {
    const session = await StudySession.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!session) return res.status(404).json({ message: 'Study session not found.' });
    res.json({ message: 'Study session deleted successfully.' });
  } catch (error) { res.status(500).json({ message: 'Could not delete session.', error: error.message }); }
});

export default router;
