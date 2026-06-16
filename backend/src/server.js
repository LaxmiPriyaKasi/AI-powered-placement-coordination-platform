import express from 'express';
import cors from 'cors';
import { config } from './config/index.js';
import jobMarketRoutes from './routes/jobMarket.js';
import triggerEventsRoutes from './routes/triggerEvents.js';
import studentMatchingRoutes from './routes/studentMatching.js';

const app = express();

// Middleware
app.use(cors({ origin: config.corsOrigin }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/job-market', jobMarketRoutes);
app.use('/api/trigger-events', triggerEventsRoutes);
app.use('/api/student-matching', studentMatchingRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'placement-coordinator-backend' });
});

app.listen(config.port, () => {
  console.log(`Backend server running on port ${config.port}`);
});
