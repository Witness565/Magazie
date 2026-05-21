import { Roles } from '../Helpers/Types.js';
import { AuditActiuni, AuditEntitati } from '../Helpers/AuditTypes.js';
import { PredareRepository } from '../Repositories/PredareRepository.js';
import { AuditRepository } from '../Repositories/AuditRepository.js';

export const validateReturns = async (req, res) => {
    if (req.userRole !== Roles.Admin) {
        return res.status(403).send({ msg: 'Access denied' });
    }

    const { articoleIds } = req.body;

    if (!articoleIds || !Array.isArray(articoleIds) || articoleIds.length === 0) {
        return res.status(400).send({ msg: 'Invalid data: articoleIds array is required' });
    }

    try {
        const validation = await PredareRepository.validateReturns(articoleIds);
        const result = validation.map(articol => ({
            Id: articol.Id,
            Status: articol.Status,
            ImprumutatDe: articol.Nume && articol.Prenume
                ? `${articol.Nume} ${articol.Prenume}`
                : null,
            ImprumutatDeId: articol.ImprumutatDeId || null,
            DataImprumut: articol.DataImprumut || null
        }));
        res.send(result);
    } catch (err) {
        console.error('Error validating returns:', err);
        return res.status(500).send({ msg: 'Database error: ' + err.message });
    }
};

export const predaCostume = async (req, res) => {
    if (req.userRole !== Roles.Admin) {
        return res.status(403).send({ msg: 'Access denied' });
    }

    const { predatDeId, normalReturns, auditItems } = req.body;

    if (!predatDeId) {
        return res.status(400).send({ msg: 'Invalid data: predatDeId is required' });
    }

    if ((!normalReturns || normalReturns.length === 0) && (!auditItems || auditItems.length === 0)) {
        return res.status(400).send({ msg: 'Invalid data: at least one of normalReturns or auditItems is required' });
    }

    // Validate audit items have dataImprumut and it's before today
    if (auditItems && auditItems.length > 0) {
        for (const item of auditItems) {
            if (!item.articolId || !item.dataImprumut) {
                return res.status(400).send({ msg: 'Invalid data: each audit item must have articolId and dataImprumut' });
            }
            
            const dataImprumut = new Date(item.dataImprumut);
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            
            if (dataImprumut >= today) {
                return res.status(400).send({ msg: 'Invalid data: dataImprumut must be before today' });
            }
        }
    }

    try {
        const now = new Date();
        const dataPredare = new Date(now.getTime() - (now.getTimezoneOffset() * 60000))
            .toISOString()
            .slice(0, 19)
            .replace('T', ' ');
        
        await PredareRepository.predaCostume(predatDeId, normalReturns, auditItems, dataPredare);
        await AuditRepository.logAction({
            actiune: AuditActiuni.PREDARE_EFECTUATA,
            entitate: AuditEntitati.PREDARE,
            entitateId: predatDeId,
            detalii: {
                predatDeId,
                normalReturns: normalReturns || [],
                auditItems: auditItems || [],
                dataPredare
            },
            utilizatorId: req.userId
        });
        res.status(200).send({ msg: 'Predare efectuata cu succes' });
    } catch (err) {
        console.error('Error processing return:', err);
        return res.status(500).send({ msg: 'Database error: ' + err.message });
    }
};
