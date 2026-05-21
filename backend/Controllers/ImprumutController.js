import { Roles } from '../Helpers/Types.js';
import { AuditActiuni, AuditEntitati } from '../Helpers/AuditTypes.js';
import { ImprumutRepository } from '../Repositories/ImprumutRepository.js';
import { AuditRepository } from '../Repositories/AuditRepository.js';
// const UserRepository = require('../Repositories/UserRepository');

export const imprumutaCostume = async (req, res) => {
    if (req.userRole !== Roles.Admin) {
        return res.status(403).send({ msg: 'Access denied' });
    }

    const { profilId, articole } = req.body;

    if (!profilId || !articole || !Array.isArray(articole) || articole.length === 0) {
        return res.status(400).send({ msg: 'Invalid data: profilId and articole are required' });
    }

    try {
        const now = new Date();
        const dataImprumut = new Date(now.getTime() - (now.getTimezoneOffset() * 60000))
            .toISOString()
            .slice(0, 19)
            .replace('T', ' ');
        const imprumutId = await ImprumutRepository.creazaImprumut(profilId, articole, dataImprumut);
        await AuditRepository.logAction({
            actiune: AuditActiuni.IMPRUMUT_CREAT,
            entitate: AuditEntitati.IMPRUMUT,
            entitateId: imprumutId,
            detalii: { profilId, articole, dataImprumut },
            utilizatorId: req.userId
        });
        res.status(201).send({ msg: 'Imprumut creat cu succes', imprumutId });
    } catch (err) {
        console.error('Error creating imprumut:', err);
        return res.status(500).send({ msg: 'Database error: ' + err.message });
    }
};

export const getImprumuturi = async (req, res) => {
    if (req.userRole !== Roles.Admin) {
        return res.status(403).send({ msg: 'Access denied' });
    }

    try {
        const { activeTab, search, genFilter, numeFilter, page = 1, pageSize = 10 } = req.query;
        const pageNum = parseInt(page);
        const pageSizeNum = parseInt(pageSize);
        
        const result = await ImprumutRepository.getImprumuturi(activeTab, search, genFilter, numeFilter, pageNum, pageSizeNum);
        
        res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
        res.set('Pragma', 'no-cache');
        res.set('Expires', '0');
        
        res.status(200).json(result);
    } catch (err) {
        console.error('Error fetching loan history:', err);
        return res.status(500).send({ msg: 'Database error: ' + err.message });
    }
};

export const getMyImprumuturi = async (req, res) => {
    const utilizatorId = req.userId;

    if (!utilizatorId) {
        return res.status(401).send({ msg: 'User not authenticated' });
    }

    try {
        const { activeTab, search, page = 1, pageSize = 10 } = req.query;
        const pageNum = parseInt(page);
        const pageSizeNum = parseInt(pageSize);
        
        // Get ProfilId from UtilizatorId
        const profilId = await ImprumutRepository.getProfilIdByUtilizatorId(utilizatorId);
        
        if (!profilId) {
            return res.status(404).send({ msg: 'Profile not found for this user' });
        }
        
        const result = await ImprumutRepository.getImprumuturiForUser(profilId, activeTab, search, pageNum, pageSizeNum);
        
        res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
        res.set('Pragma', 'no-cache');
        res.set('Expires', '0');
        
        res.status(200).json(result);
    } catch (err) {
        console.error('Error fetching user loan history:', err);
        return res.status(500).send({ msg: 'Database error: ' + err.message });
    }
};

export const validateArticole = async (req, res) => {
    if (req.userRole !== Roles.Admin) {
        return res.status(403).send({ msg: 'Access denied' });
    }

    const { articoleIds } = req.body;

    if (!articoleIds || !Array.isArray(articoleIds) || articoleIds.length === 0) {
        return res.status(400).send({ msg: 'Invalid data: articoleIds array is required' });
    }

    try {
        const validation = await ImprumutRepository.validateArticole(articoleIds);
        const result = validation.map(articol => ({
            Id: articol.Id,
            Status: articol.Status,
            ImprumutatDe: articol.Status === 'Imprumutat' && articol.Nume && articol.Prenume
                ? `${articol.Nume} ${articol.Prenume}`
                : null
        }));
        res.send(result);
    } catch (err) {
        console.error('Error validating articole:', err);
        return res.status(500).send({ msg: 'Database error: ' + err.message });
    }
};

export const getActiveLoansForUser = async (req, res) => {
    if (req.userRole !== Roles.Admin) {
        return res.status(403).send({ msg: 'Access denied' });
    }

    const { profilId } = req.params;

    try {
        const loans = await ImprumutRepository.getActiveLoansForUser(profilId);
        res.send(loans);
    } catch (err) {
        console.error('Error fetching active loans:', err);
        return res.status(500).send({ msg: 'Database error: ' + err.message });
    }
};

export const transferImprumuturi = async (req, res) => {
    if (req.userRole !== Roles.Admin) {
        return res.status(403).send({ msg: 'Access denied' });
    }

    const { fromProfilId, toProfilId, articleIds } = req.body;

    if (!fromProfilId || !toProfilId) {
        return res.status(400).send({ msg: 'fromProfilId and toProfilId are required' });
    }

    if (fromProfilId === toProfilId) {
        return res.status(400).send({ msg: 'Cannot transfer to the same user' });
    }

    if (articleIds && (!Array.isArray(articleIds) || articleIds.length === 0)) {
        return res.status(400).send({ msg: 'articleIds must be a non-empty array when provided' });
    }

    try {
        const result = await ImprumutRepository.transferImprumuturi(fromProfilId, toProfilId, articleIds);
        res.status(200).send({ 
            msg: 'Transfer completed successfully', 
            count: result.count,
            articles: result.articles
        });
    } catch (err) {
        console.error('Error transferring loans:', err);
        if (err.message.includes('already has these articles')) {
            return res.status(409).send({ msg: err.message });
        }
        if (err.message.includes('No active loans')) {
            return res.status(404).send({ msg: err.message });
        }
        if (err.message.includes('modified during transfer')) {
            return res.status(409).send({ msg: err.message });
        }
        return res.status(500).send({ msg: 'Database error: ' + err.message });
    }
};

export const getDistinctNumeFromImprumuturi = async (req, res) => {
    if (req.userRole !== Roles.Admin) {
        return res.status(403).send({ msg: 'Access denied' });
    }

    try {
        const numeList = await ImprumutRepository.getDistinctNumeFromImprumuturi();
        res.send(numeList);
    } catch (err) {
        console.error('Error fetching distinct nume:', err);
        return res.status(500).send({ msg: 'Database error: ' + err.message });
    }
};