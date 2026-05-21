import express from 'express';
const router = express.Router();
import { healthCheck } from '../Controllers/HealthController.js';

// Health check route
router.get('/check', healthCheck);

export default router;
