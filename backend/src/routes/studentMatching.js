import express from 'express';
import { upload } from '../middleware/upload.js';
import axios from 'axios';
import FormData from 'form-data';
import fs from 'fs';
import { config } from '../config/index.js';

const router = express.Router();

router.post('/upload-resume', upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    console.log('Processing resume:', req.file.filename);

    // Create form data for Python microservice
    const formData = new FormData();
    formData.append('resume', fs.createReadStream(req.file.path), {
      filename: req.file.originalname,
      contentType: req.file.mimetype
    });

    // Send to Python microservice
    const response = await axios.post(
      `${config.pythonServiceUrl}/parse-resume`,
      formData,
      {
        headers: formData.getHeaders(),
        timeout: 30000
      }
    );

    // Clean up uploaded file
    fs.unlinkSync(req.file.path);

    res.json(response.data);
  } catch (error) {
    console.error('Error processing resume:', error.message);
    res.status(500).json({ error: error.message || 'Failed to process resume' });
  }
});

router.post('/upload-resumes', upload.array('resumes', 50), async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: 'No files uploaded' });
    }

    console.log(`Processing ${req.files.length} resumes...`);

    const students = [];
    const errors = [];

    // Process files sequentially to avoid overwhelming the service
    for (const file of req.files) {
      try {
        const formData = new FormData();
        formData.append('resume', fs.createReadStream(file.path), {
          filename: file.originalname,
          contentType: file.mimetype
        });

        const response = await axios.post(
          `${config.pythonServiceUrl}/parse-resume`,
          formData,
          {
            headers: formData.getHeaders(),
            timeout: 30000
          }
        );

        if (response.data.success) {
          students.push(response.data.student);
        }

        // Clean up
        fs.unlinkSync(file.path);
      } catch (error) {
        console.error(`Error processing ${file.originalname}:`, error.message);
        errors.push({ filename: file.originalname, error: error.message });
      }
    }

    res.json({
      success: true,
      students,
      errors,
      processed: students.length,
      failed: errors.length
    });
  } catch (error) {
    console.error('Error in bulk resume upload:', error);
    res.status(500).json({ error: error.message });
  }
});

router.post('/match', async (req, res) => {
  try {
    const { jdText } = req.body;

    if (!jdText) {
      return res.status(400).json({ error: 'Job description text is required' });
    }

    console.log('Matching candidates to JD...');

    const response = await axios.post(
      `${config.pythonServiceUrl}/match-candidates`,
      { jdText },
      { timeout: 30000 }
    );

    res.json(response.data);
  } catch (error) {
    console.error('Error matching candidates:', error.message);
    res.status(500).json({ error: error.message || 'Failed to match candidates' });
  }
});

router.post('/parse-jd', upload.single('jd'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    console.log('Processing JD:', req.file.filename);

    const formData = new FormData();
    formData.append('jd', fs.createReadStream(req.file.path), {
      filename: req.file.originalname,
      contentType: req.file.mimetype
    });

    const response = await axios.post(
      `${config.pythonServiceUrl}/parse-jd`,
      formData,
      {
        headers: formData.getHeaders(),
        timeout: 30000
      }
    );

    fs.unlinkSync(req.file.path);

    res.json(response.data);
  } catch (error) {
    console.error('Error parsing JD:', error.message);
    res.status(500).json({ error: error.message || 'Failed to parse JD' });
  }
});

router.post('/reset-collection', async (req, res) => {
  try {
    const response = await axios.post(`${config.pythonServiceUrl}/reset-collection`);
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
