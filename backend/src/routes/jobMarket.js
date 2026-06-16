import express from 'express';
import { upload } from '../middleware/upload.js';
import { generateJobMarketReport } from '../services/jobMarketService.js';

const router = express.Router();

router.post('/upload', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    console.log('Processing file:', req.file.filename);

    const report = await generateJobMarketReport(req.file.path);

    res.json({ success: true, report });
  } catch (error) {
    console.error('Error in job market upload:', error);
    res.status(500).json({ error: error.message || 'Failed to generate report' });
  }
});

export default router;
