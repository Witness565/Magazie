import express from 'express';
const router = express.Router();
import { verifyToken } from '../Helpers/AuthFilter.js';
import { validateReturns, predaCostume } from '../Controllers/PredareController.js';

// Validate articles for return (Admin only)
router.post('/validate',
    verifyToken,
    validateReturns);

// Process costume returns (Admin only)
router.post('/preda',
    verifyToken,
    predaCostume);

export default router;
