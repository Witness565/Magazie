// server/routes/userRoutes.js

// const express = require('express');
import express from 'express';
const router = express.Router();
import { verifyToken } from '../Helpers/AuthFilter.js';
import { getCurrentUser, vizualizeazaListaUtilizatori, getUsersWithProfiles, updateUtilizator, deleteUtilizator, createUtilizator, updateMyProfile, changeMyPassword } from '../Controllers/UtilizatorController.js';
// const { getAllUsers } = require('../Controllers/UserController');
// const { verifyToken } = require('../Helpers/AuthFilter');

// Get current user's data
router.get('/me',
    verifyToken,
    getCurrentUser);

// Update current user's profile
router.put('/me',
    verifyToken,
    updateMyProfile);

// Change current user's password
router.put('/me/password',
    verifyToken,
    changeMyPassword);

// Get users with profiles (Admin only)
router.get('/with-profiles',
    verifyToken,
    getUsersWithProfiles);

// Get all users (Admin only)
router.get('/',
    verifyToken,
    vizualizeazaListaUtilizatori);

// Create user (Admin only)
router.post('/',
    verifyToken,
    createUtilizator);

// Update user (Admin only)
router.put('/:id',
    verifyToken,
    updateUtilizator);

// Delete user (Admin only)
router.delete('/:id',
    verifyToken,
    deleteUtilizator);

export default router;
