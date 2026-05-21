// server/models/userModel.js

import db from '../config/db.js';

export const UtilizatorRepository = {
    gasesteUtilizatorDupaNumeUtilizator: async (username) => {
        const query = 'SELECT * FROM Utilizator WHERE NumeUtilizator = ? AND (EsteSters = 0 OR EsteSters IS NULL)';
        try {
            const [results] = await db.execute(query, [username]);
            return results[0];
        } catch (err) {
            throw err;
        }
    },

    gasesteUtilizatorDupaEmail: async (email, excludeUserId = null) => {
        let query = 'SELECT u.Id, u.NumeUtilizator, p.Email FROM Utilizator u LEFT JOIN Profil p ON u.Id = p.UtilizatorId WHERE p.Email = ? AND (p.EsteSters = 0 OR p.EsteSters IS NULL)';
        const params = [email];
        
        if (excludeUserId !== null) {
            query += ' AND u.Id != ?';
            params.push(excludeUserId);
        }
        
        try {
            const [results] = await db.execute(query, params);
            return results[0];
        } catch (err) {
            throw err;
        }
    },

    vizualizeazaListaUtilizatori: async () => {
        const query = 'SELECT Id, NumeUtilizator, Rol FROM Utilizator WHERE (EsteSters = 0 OR EsteSters IS NULL)';
        try {
            const [results] = await db.execute(query);
            return results;
        } catch (err) {
            throw err;
        }
    },

    getUserById: async (userId) => {
        const query = `
            SELECT 
                u.Id,
                u.NumeUtilizator,
                u.Rol,
                p.Nume,
                p.Prenume,
                p.Email,
                p.Telefon,
                p.TipUtilizator,
                p.NumarCostum
            FROM Utilizator u
            LEFT JOIN Profil p ON u.Id = p.UtilizatorId
            WHERE u.Id = ? AND (p.EsteSters = 0 OR p.EsteSters IS NULL)
        `;
        try {
            const [results] = await db.execute(query, [userId]);
            return results[0];
        } catch (err) {
            throw err;
        }
    },

    vizualizeazaUtilizatoriCuProfile: async (search = '') => {
        let query = `
            SELECT 
                u.Id,
                u.NumeUtilizator,
                u.Rol,
                p.Nume,
                p.Prenume,
                p.Email,
                p.Telefon,
                p.TipUtilizator,
                p.NumarCostum
            FROM Utilizator u
            LEFT JOIN Profil p ON u.Id = p.UtilizatorId
            WHERE (p.EsteSters = 0 OR p.EsteSters IS NULL)
        `;
        
        const params = [];
        
        if (search) {
            query += ` AND (
                u.NumeUtilizator LIKE ? OR
                p.Nume LIKE ? OR
                p.Prenume LIKE ? OR
                p.Email LIKE ? OR
                p.Telefon LIKE ?
            )`;
            const searchPattern = `%${search}%`;
            params.push(searchPattern, searchPattern, searchPattern, searchPattern, searchPattern);
        }
        
        query += ` ORDER BY p.Nume ASC, p.Prenume ASC`;
        
        try {
            const [results] = await db.execute(query, params);
            return results;
        } catch (err) {
            throw err;
        }
    },

    updateUtilizatorCuProfil: async (id, utilizatorData, profilData) => {
        const connection = await db.getConnection();
        
        try {
            await connection.beginTransaction();
            
            // Update Utilizator
            const updateUtilizatorQuery = `
                UPDATE Utilizator 
                SET NumeUtilizator = ?, Rol = ?
                WHERE Id = ?
            `;
            const [utilizatorResult] = await connection.execute(updateUtilizatorQuery, [
                utilizatorData.NumeUtilizator,
                utilizatorData.Rol,
                id
            ]);
            
            if (utilizatorResult.affectedRows === 0) {
                throw new Error('Utilizator not found');
            }
            
            // Update or Insert Profil
            const checkProfilQuery = 'SELECT Id FROM Profil WHERE UtilizatorId = ?';
            const [existingProfil] = await connection.execute(checkProfilQuery, [id]);
            
            if (existingProfil.length > 0) {
                // Update existing profile
                const updateProfilQuery = `
                    UPDATE Profil 
                    SET Nume = ?, Prenume = ?, Email = ?, Telefon = ?, TipUtilizator = ?, NumarCostum = ?
                    WHERE UtilizatorId = ?
                `;
                await connection.execute(updateProfilQuery, [
                    profilData.Nume,
                    profilData.Prenume,
                    profilData.Email,
                    profilData.Telefon,
                    profilData.TipUtilizator,
                    profilData.NumarCostum,
                    id
                ]);
            } else {
                // Insert new profile if doesn't exist
                const insertProfilQuery = `
                    INSERT INTO Profil (UtilizatorId, Nume, Prenume, Email, Telefon, TipUtilizator, NumarCostum)
                    VALUES (?, ?, ?, ?, ?, ?, ?)
                `;
                await connection.execute(insertProfilQuery, [
                    id,
                    profilData.Nume,
                    profilData.Prenume,
                    profilData.Email,
                    profilData.Telefon,
                    profilData.TipUtilizator,
                    profilData.NumarCostum
                ]);
            }
            
            await connection.commit();
            
            // Return updated user
            const [updated] = await connection.execute(`
                SELECT 
                    u.Id,
                    u.NumeUtilizator,
                    u.Rol,
                    p.Nume,
                    p.Prenume,
                    p.Email,
                    p.Telefon,
                    p.TipUtilizator,
                    p.NumarCostum
                FROM Utilizator u
                LEFT JOIN Profil p ON u.Id = p.UtilizatorId
                WHERE u.Id = ?
            `, [id]);
            
            return updated[0];
        } catch (err) {
            await connection.rollback();
            throw err;
        } finally {
            connection.release();
        }
    },

    stergeUtilizator: async (id) => {
        const connection = await db.getConnection();
        
        try {
            await connection.beginTransaction();
            
            // Check if user exists
            const checkQuery = 'SELECT Id FROM Utilizator WHERE Id = ?';
            const [user] = await connection.execute(checkQuery, [id]);
            
            if (user.length === 0) {
                throw new Error('Utilizator not found');
            }
            
            // Soft delete: Set EsteSters = 1 in both Utilizator and Profil tables
            await connection.execute(
                'UPDATE Utilizator SET EsteSters = 1 WHERE Id = ?',
                [id]
            );
            await connection.execute(
                'UPDATE Profil SET EsteSters = 1 WHERE UtilizatorId = ?',
                [id]
            );
            
            await connection.commit();
            return true;
        } catch (err) {
            await connection.rollback();
            throw err;
        } finally {
            connection.release();
        }
    },

    createUtilizatorCuProfil: async (utilizatorData, profilData) => {
        const connection = await db.getConnection();
        
        try {
            await connection.beginTransaction();
            
            let utilizatorId = null;
            
            // Only create Utilizator if utilizatorData is provided
            if (utilizatorData) {
                const insertUtilizatorQuery = `
                    INSERT INTO Utilizator (NumeUtilizator, Parola, Rol)
                    VALUES (?, ?, ?)
                `;
                const [utilizatorResult] = await connection.execute(insertUtilizatorQuery, [
                    utilizatorData.NumeUtilizator,
                    utilizatorData.Parola,
                    utilizatorData.Rol
                ]);
                
                utilizatorId = utilizatorResult.insertId;
            }
            
            // Insert into Profil table (with or without UtilizatorId)
            const insertProfilQuery = `
                INSERT INTO Profil (UtilizatorId, Nume, Prenume, Email, Telefon, TipUtilizator, NumarCostum, EsteSters)
                VALUES (?, ?, ?, ?, ?, ?, ?, 0)
            `;
            await connection.execute(insertProfilQuery, [
                utilizatorId, // Will be NULL if no user account created
                profilData.Nume || null,
                profilData.Prenume || null,
                profilData.Email || null,
                profilData.Telefon || null,
                profilData.TipUtilizator || null,
                profilData.NumarCostum || null
            ]);
            
            await connection.commit();
            
            // Return created record
            if (utilizatorId) {
                const [created] = await connection.execute(`
                    SELECT 
                        u.Id,
                        u.NumeUtilizator,
                        u.Rol,
                        p.Nume,
                        p.Prenume,
                        p.Email,
                        p.Telefon,
                        p.TipUtilizator,
                        p.NumarCostum
                    FROM Utilizator u
                    LEFT JOIN Profil p ON u.Id = p.UtilizatorId
                    WHERE u.Id = ?
                `, [utilizatorId]);
                
                return created[0];
            } else {
                // For profile-only, return the profile data
                return {
                    Id: null,
                    NumeUtilizator: null,
                    Rol: null,
                    ...profilData
                };
            }
        } catch (err) {
            await connection.rollback();
            throw err;
        } finally {
            connection.release();
        }
    },

    updateMyProfile: async (userId, profilData) => {
        const connection = await db.getConnection();
        
        try {
            await connection.beginTransaction();
            
            // Check if profile exists for this user
            const checkProfilQuery = 'SELECT Id FROM Profil WHERE UtilizatorId = ?';
            const [existingProfil] = await connection.execute(checkProfilQuery, [userId]);
            
            if (existingProfil.length > 0) {
                // Update existing profile (only editable fields)
                const updateProfilQuery = `
                    UPDATE Profil 
                    SET Nume = ?, Prenume = ?, Email = ?, Telefon = ?
                    WHERE UtilizatorId = ?
                `;
                await connection.execute(updateProfilQuery, [
                    profilData.Nume,
                    profilData.Prenume,
                    profilData.Email,
                    profilData.Telefon,
                    userId
                ]);
            } else {
                // Insert new profile if doesn't exist
                const insertProfilQuery = `
                    INSERT INTO Profil (UtilizatorId, Nume, Prenume, Email, Telefon)
                    VALUES (?, ?, ?, ?, ?)
                `;
                await connection.execute(insertProfilQuery, [
                    userId,
                    profilData.Nume,
                    profilData.Prenume,
                    profilData.Email,
                    profilData.Telefon
                ]);
            }
            
            await connection.commit();
            return true;
        } catch (err) {
            await connection.rollback();
            throw err;
        } finally {
            connection.release();
        }
    },

    changePassword: async (userId, newPassword) => {
        const query = 'UPDATE Utilizator SET Parola = ? WHERE Id = ?';
        try {
            const [result] = await db.execute(query, [newPassword, userId]);
            if (result.affectedRows === 0) {
                throw new Error('Utilizator not found');
            }
            return true;
        } catch (err) {
            throw err;
        }
    }
}
