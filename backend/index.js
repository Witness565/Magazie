// server/server.js

// Load environment variables
import dotenv from 'dotenv';
dotenv.config();

// const express = require('express');
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

// Get __dirname equivalent for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
// const cors = require('cors');
import cors from 'cors';
// const bodyParser = require('body-parser');
import bodyParser from 'body-parser';

// const authRoutes = require('./Routes/AuthRoutes');
import authRoutes from './Routes/AuthRoutes.js';
// const userRoutes = require('./Routes/UserRoutes');
import utilizatorRoutes from './Routes/UtilizatorRoutes.js';
import imprumutRoutes from './Routes/ImprumutRoutes.js';
import profilRoutes from './Routes/ProfilRoutes.js';
import predareRoutes from './Routes/PredareRoutes.js';
import articolRoutes from './Routes/ArticolRoutes.js';
import healthRoutes from './Routes/HealthRoutes.js';

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/utilizator', utilizatorRoutes);
app.use('/api/imprumut', imprumutRoutes);
app.use('/api/profil', profilRoutes);
app.use('/api/predare', predareRoutes);
app.use('/api/articol', articolRoutes);
app.use('/api/health', healthRoutes);

// Serve static files from the parent directory (where frontend build is deployed)
app.use(express.static(path.join(__dirname, '../')));

// Catch-all route to serve index.html for any non-API routes (SPA routing)
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../index.html'));
});

// Start the server
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
