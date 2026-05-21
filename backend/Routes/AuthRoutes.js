// server/routes/authRoutes.js

// const express = require('express');
import express from 'express';
const router = express.Router();
// const {login} = require('../Controllers/AuthController');
import { login } from '../Controllers/AuthController.js';

// Login Route
router.post('/login', login);

export default router;
