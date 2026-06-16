import express from 'express';
import { analyzeTriggerEvents } from '../services/triggerEventsService.js';

const router = express.Router();

router.post('/analyze', async (req, res) => {
  try {
    const { region, domain, timeframe } = req.body;
    const events = await analyzeTriggerEvents({ region, domain, timeframe });
    res.json({ success: true, events });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
