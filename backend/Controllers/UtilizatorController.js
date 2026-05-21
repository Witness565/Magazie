import { Roles } from '../Helpers/Types.js';
import { AuditActiuni, AuditEntitati } from '../Helpers/AuditTypes.js';
import bcryptjs from 'bcryptjs';
// const UserRepository = require('../Repositories/UserRepository');
import { UtilizatorRepository } from '../Repositories/UtilizatorRepository.js';
import { AuditRepository } from '../Repositories/AuditRepository.js';

export const getCurrentUser = async (req, res) => {
    const userId = req.userId;

    try {
        const userData = await UtilizatorRepository.getUserById(userId);
        
        if (!userData) {
            return res.status(404).send({ msg: 'Utilizatorul nu a fost găsit' });
        }
        
        res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
        res.set('Pragma', 'no-cache');
        res.set('Expires', '0');
        
        res.status(200).json(userData);
    } catch (err) {
        console.error('Eroare la încărcarea datelor utilizatorului:', err);
        return res.status(500).send({ msg: 'Eroare de bază de date: ' + err.message });
    }
};

export const vizualizeazaListaUtilizatori = async (req, res) => {
    if (req.userRole !== Roles.Admin) {
        return res.status(403).send({ msg: 'Access denied' });
    }

    try {
        const utilizatori = await UtilizatorRepository.vizualizeazaListaUtilizatori();
        res.send(utilizatori);
    } catch (err) {
        return res.status(500).send({ msg: 'Database error: ' + err });
    }
};

export const getUsersWithProfiles = async (req, res) => {
    if (req.userRole !== Roles.Admin) {
        return res.status(403).send({ msg: 'Access denied' });
    }

    const { search } = req.query;

    try {
        const usersWithProfiles = await UtilizatorRepository.vizualizeazaUtilizatoriCuProfile(search || '');
        
        res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
        res.set('Pragma', 'no-cache');
        res.set('Expires', '0');
        
        res.status(200).json(usersWithProfiles);
    } catch (err) {
        console.error('Error fetching users with profiles:', err);
        return res.status(500).send({ msg: 'Database error: ' + err.message });
    }
};

export const updateUtilizator = async (req, res) => {
    if (req.userRole !== Roles.Admin) {
        return res.status(403).send({ msg: 'Access denied' });
    }

    const { id } = req.params;
    const { NumeUtilizator, Rol, Nume, Prenume, Email, Telefon, TipUtilizator, NumarCostum } = req.body;

    if (!NumeUtilizator || !Rol) {
        return res.status(400).send({ msg: 'NumeUtilizator și Rol sunt obligatorii' });
    }

    try {
        const utilizatorData = { NumeUtilizator, Rol };
        const profilData = { Nume, Prenume, Email, Telefon, TipUtilizator, NumarCostum };
        
        const updated = await UtilizatorRepository.updateUtilizatorCuProfil(id, utilizatorData, profilData);
        
        res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
        res.set('Pragma', 'no-cache');
        res.set('Expires', '0');
        
        await AuditRepository.logAction({
            actiune: AuditActiuni.UTILIZATOR_MODIFICAT,
            entitate: AuditEntitati.UTILIZATOR,
            entitateId: id,
            detalii: { NumeUtilizator, Rol, Nume, Prenume, Email, Telefon, TipUtilizator, NumarCostum },
            utilizatorId: req.userId
        });
        res.status(200).json({ msg: 'Utilizator actualizat cu succes', utilizator: updated });
    } catch (err) {
        console.error('Error updating utilizator:', err);
        if (err.message === 'Utilizator not found') {
            return res.status(404).send({ msg: 'Utilizator nu a fost găsit' });
        }
        return res.status(500).send({ msg: 'Database error: ' + err.message });
    }
};

export const deleteUtilizator = async (req, res) => {
    if (req.userRole !== Roles.Admin) {
        return res.status(403).send({ msg: 'Access denied' });
    }

    const { id } = req.params;

    try {
        const utilizatorDeAudit = await UtilizatorRepository.getUserById(parseInt(id));
        await UtilizatorRepository.stergeUtilizator(id);
        
        res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
        res.set('Pragma', 'no-cache');
        res.set('Expires', '0');
        
        await AuditRepository.logAction({
            actiune: AuditActiuni.UTILIZATOR_STERS,
            entitate: AuditEntitati.UTILIZATOR,
            entitateId: id,
            detalii: utilizatorDeAudit
                ? { NumeUtilizator: utilizatorDeAudit.NumeUtilizator, Rol: utilizatorDeAudit.Rol, Nume: utilizatorDeAudit.Nume, Prenume: utilizatorDeAudit.Prenume }
                : null,
            utilizatorId: req.userId
        });
        res.status(200).json({ msg: 'Utilizator șters cu succes' });
    } catch (err) {
        console.error('Error deleting utilizator:', err);
        if (err.message === 'Utilizator not found') {
            return res.status(404).send({ msg: 'Utilizator nu a fost găsit' });
        }
        return res.status(500).send({ msg: 'Database error: ' + err.message });
    }
};

export const createUtilizator = async (req, res) => {
    if (req.userRole !== Roles.Admin) {
        return res.status(403).send({ msg: 'Access denied' });
    }

    const { NumeUtilizator, Parola, Rol, Nume, Prenume, Email, Telefon, TipUtilizator, NumarCostum, createUserAccount } = req.body;

    // Nume and Prenume are always required
    if (!Nume || !Prenume) {
        return res.status(400).send({ msg: 'Nume și Prenume sunt obligatorii' });
    }

    // If creating user account, validate user credentials
    if (createUserAccount) {
        if (!NumeUtilizator || !Parola || !Rol) {
            return res.status(400).send({ msg: 'NumeUtilizator, Parola și Rol sunt obligatorii pentru cont utilizator' });
        }
    }

    try {
        let utilizatorData = null;
        if (createUserAccount) {
            // Hash password before storing
            const hashedPassword = await bcryptjs.hash(Parola, 10);
            utilizatorData = { NumeUtilizator, Parola: hashedPassword, Rol };
        }
        const profilData = { Nume, Prenume, Email, Telefon, TipUtilizator, NumarCostum };
        
        const created = await UtilizatorRepository.createUtilizatorCuProfil(utilizatorData, profilData);
        
        res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
        res.set('Pragma', 'no-cache');
        res.set('Expires', '0');
        
        res.status(201).json({ msg: createUserAccount ? 'Utilizator creat cu succes' : 'Profil creat cu succes', utilizator: created });
        await AuditRepository.logAction({
            actiune: AuditActiuni.UTILIZATOR_CREAT,
            entitate: AuditEntitati.UTILIZATOR,
            entitateId: created?.Id || null,
            detalii: {
                NumeUtilizator: createUserAccount ? NumeUtilizator : null,
                Rol: createUserAccount ? Rol : null,
                Nume,
                Prenume,
                TipUtilizator,
                createUserAccount: !!createUserAccount
            },
            utilizatorId: req.userId
        });
    } catch (err) {
        console.error('Error creating utilizator:', err);
        if (err.code === 'ER_DUP_ENTRY') {
            return res.status(409).send({ msg: 'Numele de utilizator există deja' });
        }
        return res.status(500).send({ msg: 'Database error: ' + err.message });
    }
};

export const updateMyProfile = async (req, res) => {
    const userId = req.userId;
    const { Nume, Prenume, Email, Telefon } = req.body;

    if (!Nume || !Prenume || !Email) {
        return res.status(400).send({ msg: 'Nume, Prenume și Email sunt obligatorii' });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(Email)) {
        return res.status(400).send({ msg: 'Adresa de email nu este validă' });
    }

    try {
        // Check if email is already used by another user
        const existingUser = await UtilizatorRepository.gasesteUtilizatorDupaEmail(Email, userId);
        if (existingUser) {
            return res.status(409).send({ msg: 'Adresa de email este deja folosită de alt utilizator' });
        }

        const profilData = { Nume, Prenume, Email, Telefon };
        await UtilizatorRepository.updateMyProfile(userId, profilData);
        
        res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
        res.set('Pragma', 'no-cache');
        res.set('Expires', '0');
        
        await AuditRepository.logAction({
            actiune: AuditActiuni.PROFIL_MODIFICAT,
            entitate: AuditEntitati.PROFIL,
            entitateId: userId,
            detalii: { Nume, Prenume, Email, Telefon },
            utilizatorId: req.userId
        });
        res.status(200).json({ msg: 'Profil actualizat cu succes' });
    } catch (err) {
        console.error('Error updating profile:', err);
        return res.status(500).send({ msg: 'Database error: ' + err.message });
    }
};

export const changeMyPassword = async (req, res) => {
    const userId = req.userId;
    const { currentPassword, newPassword, forgotPassword } = req.body;

    if (!newPassword) {
        return res.status(400).send({ msg: 'Parola nouă este obligatorie' });
    }

    // Validate password: minimum 8 characters, at least one uppercase, at least one digit
    if (newPassword.length < 8) {
        return res.status(400).send({ msg: 'Parola nouă trebuie să aibă cel puțin 8 caractere' });
    }

    if (!/[A-Z]/.test(newPassword)) {
        return res.status(400).send({ msg: 'Parola nouă trebuie să conțină cel puțin o literă mare' });
    }

    if (!/\d/.test(newPassword)) {
        return res.status(400).send({ msg: 'Parola nouă trebuie să conțină cel puțin o cifră' });
    }

    try {
        // If not using forgot password option, verify current password
        if (!forgotPassword) {
            if (!currentPassword) {
                return res.status(400).send({ msg: 'Parola curentă este obligatorie' });
            }

            // Get user to verify current password
            const user = await UtilizatorRepository.gasesteUtilizatorDupaNumeUtilizator(
                (await UtilizatorRepository.getUserById(userId)).NumeUtilizator
            );

            if (!user) {
                return res.status(401).send({ msg: 'Utilizator nu a fost găsit' });
            }

            // Compare current password with bcryptjs
            const isMatch = await bcryptjs.compare(currentPassword, user.Parola);
            if (!isMatch) {
                return res.status(401).send({ msg: 'Parola curentă este incorectă' });
            }
        }

        // Hash new password before updating
        const hashedPassword = await bcryptjs.hash(newPassword, 10);
        await UtilizatorRepository.changePassword(userId, hashedPassword);
        
        res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
        res.set('Pragma', 'no-cache');
        res.set('Expires', '0');
        
        res.status(200).json({ msg: 'Parola a fost schimbată cu succes' });
    } catch (err) {
        console.error('Error changing password:', err);
        return res.status(500).send({ msg: 'Database error: ' + err.message });
    }
};
