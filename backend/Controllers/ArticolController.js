import { Roles } from '../Helpers/Types.js';
import { AuditActiuni, AuditEntitati } from '../Helpers/AuditTypes.js';
import { ArticolRepository } from '../Repositories/ArticolRepository.js';
import { AuditRepository } from '../Repositories/AuditRepository.js';

export const getAllArticole = async (req, res) => {
    try {
        const { status, gen, nume, search, page = 1, pageSize = 10 } = req.query;
        const pageNum = parseInt(page);
        const pageSizeNum = parseInt(pageSize);
        
        const result = await ArticolRepository.getAllArticole(status, gen, nume, search, pageNum, pageSizeNum);
        
        // Set cache control headers to prevent 304 responses
        res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
        res.set('Pragma', 'no-cache');
        res.set('Expires', '0');
        
        res.status(200).json(result);
    } catch (err) {
        console.error('Error fetching articole:', err);
        return res.status(500).send({ msg: 'Database error: ' + err.message });
    }
};

export const updateArticol = async (req, res) => {
    if (req.userRole !== Roles.Admin) {
        return res.status(403).send({ msg: 'Access denied' });
    }

    const { id } = req.params;
    const { Nume, Numar, Gen, Observatii } = req.body;

    if (!Nume || !Numar || !Gen) {
        return res.status(400).send({ msg: 'Invalid data: Nume, Numar, and Gen are required' });
    }

    try {
        const updated = await ArticolRepository.updateArticol(id, Nume, Numar, Gen, Observatii);
        
        res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
        res.set('Pragma', 'no-cache');
        res.set('Expires', '0');
        
        await AuditRepository.logAction({
            actiune: AuditActiuni.ARTICOL_MODIFICAT,
            entitate: AuditEntitati.ARTICOL,
            entitateId: id,
            detalii: { Nume, Numar, Gen, Observatii },
            utilizatorId: req.userId
        });
        res.status(200).json({ msg: 'Articol actualizat cu succes', articol: updated });
    } catch (err) {
        console.error('Error updating articol:', err);
        if (err.message === 'Articol not found') {
            return res.status(404).send({ msg: 'Articol not found' });
        }
        return res.status(500).send({ msg: 'Database error: ' + err.message });
    }
};

export const deleteArticol = async (req, res) => {
    if (req.userRole !== Roles.Admin) {
        return res.status(403).send({ msg: 'Access denied' });
    }

    const { id } = req.params;

    try {
        await ArticolRepository.deleteArticol(id);
        
        res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
        res.set('Pragma', 'no-cache');
        res.set('Expires', '0');
        
        await AuditRepository.logAction({
            actiune: AuditActiuni.ARTICOL_STERS,
            entitate: AuditEntitati.ARTICOL,
            entitateId: id,
            detalii: null,
            utilizatorId: req.userId
        });
        res.status(200).json({ msg: 'Articol șters cu succes' });
    } catch (err) {
        console.error('Error deleting articol:', err);
        if (err.message === 'Articol not found') {
            return res.status(404).send({ msg: 'Articol not found' });
        }
        if (err.message === 'Cannot delete borrowed article') {
            return res.status(400).send({ msg: 'Nu se poate șterge un articol împrumutat' });
        }
        return res.status(500).send({ msg: 'Database error: ' + err.message });
    }
};

export const createArticol = async (req, res) => {
    if (req.userRole !== Roles.Admin) {
        return res.status(403).send({ msg: 'Access denied' });
    }

    const { Id, Nume, Numar, Gen, Observatii } = req.body;

    if (!Id || !Nume || !Numar || !Gen) {
        return res.status(400).send({ msg: 'Invalid data: Id, Nume, Numar, and Gen are required' });
    }

    try {
        const created = await ArticolRepository.createArticol(Id, Nume, Numar, Gen, Observatii);
        
        res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
        res.set('Pragma', 'no-cache');
        res.set('Expires', '0');
        
        await AuditRepository.logAction({
            actiune: AuditActiuni.ARTICOL_CREAT,
            entitate: AuditEntitati.ARTICOL,
            entitateId: Id,
            detalii: { Id, Nume, Numar, Gen, Observatii },
            utilizatorId: req.userId
        });
        res.status(201).json({ msg: 'Articol creat cu succes', articol: created });
    } catch (err) {
        console.error('Error creating articol:', err);
        if (err.message === 'Article with this ID already exists') {
            return res.status(409).send({ msg: 'Articol cu acest ID există deja' });
        }
        return res.status(500).send({ msg: 'Database error: ' + err.message });
    }
};

export const getDistinctNume = async (req, res) => {
    try {
        const numeList = await ArticolRepository.getDistinctNume();
        
        res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
        res.set('Pragma', 'no-cache');
        res.set('Expires', '0');
        
        res.status(200).json(numeList);
    } catch (err) {
        console.error('Error fetching distinct nume:', err);
        return res.status(500).send({ msg: 'Database error: ' + err.message });
    }
};
