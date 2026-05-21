import express from 'express';
const router = express.Router();
import { verifyToken } from '../Helpers/AuthFilter.js';
import { getAllArticole, updateArticol, deleteArticol, createArticol, getDistinctNume } from '../Controllers/ArticolController.js';

router.get('/denumiri-articole',
    verifyToken,
    getDistinctNume);

router.get('/',
    verifyToken,
    getAllArticole);

router.post('/',
    verifyToken,
    createArticol);

router.put('/:id',
    verifyToken,
    updateArticol);

router.delete('/:id',
    verifyToken,
    deleteArticol);

export default router;
