// server/routes/userRoutes.js

// const express = require('express');
import express from 'express';
const router = express.Router();
import { verifyToken } from '../Helpers/AuthFilter.js';
import { vizualizeazaListaProfile } from '../Controllers/ProfilController.js';


// Vizualizeaza lista porfile (Admin only)
router.get('/',
    verifyToken,
    vizualizeazaListaProfile);

export default router;