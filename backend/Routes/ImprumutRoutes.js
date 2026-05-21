// server/routes/userRoutes.js

// const express = require('express');
import express from 'express';
const router = express.Router();
import { verifyToken } from '../Helpers/AuthFilter.js';
import { imprumutaCostume, getImprumuturi, getMyImprumuturi, validateArticole, getActiveLoansForUser, transferImprumuturi, getDistinctNumeFromImprumuturi } from '../Controllers/ImprumutController.js';
// const { getAllUsers } = require('../Controllers/UserController');
// const { verifyToken } = require('../Helpers/AuthFilter');

// Imprumuta costume (Admin only)
router.post('/imprumuta',
    verifyToken,
    imprumutaCostume);

router.get('/imprumuturi',
    verifyToken,
    getImprumuturi);

router.get('/me',
    verifyToken,
    getMyImprumuturi);

router.post('/validate',
    verifyToken,
    validateArticole);

router.get('/active-by-user/:profilId',
    verifyToken,
    getActiveLoansForUser);

router.post('/transfer',
    verifyToken,
    transferImprumuturi);

router.get('/distinct-nume',
    verifyToken,
    getDistinctNumeFromImprumuturi);

export default router;