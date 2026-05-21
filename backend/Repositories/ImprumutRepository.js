import db from '../config/db.js';

export const ImprumutRepository = {
    getProfilIdByUtilizatorId: async (utilizatorId) => {
        const query = 'SELECT Id FROM Profil WHERE UtilizatorId = ? AND (EsteSters = 0 OR EsteSters IS NULL)';
        try {
            const [results] = await db.execute(query, [utilizatorId]);
            return results[0]?.Id || null;
        } catch (err) {
            throw err;
        }
    },

    getImprumuturi: async (activeTab = null, searchQuery = null, genFilter = null, numeFilter = null, page = 1, pageSize = 10) => {
        let query = `
            SELECT 
                i.Id,
                pImprumut.Nume AS ImprumutatDeNume,
                pImprumut.Prenume AS ImprumutatDePrenume,
                a.Nume AS ArticolNume,
                a.Numar AS ArticolNumar,
                a.Gen AS ArticolGen,
                i.DataImprumut,
                i.DataPredare,
                pPredare.Nume AS PredatDeNume,
                pPredare.Prenume AS PredatDePrenume,
                CASE 
                    WHEN i.DataPredare IS NULL THEN 'Activ'
                    ELSE 'Predat'
                END AS Status
            FROM Imprumut i
            INNER JOIN Articol a ON i.ArticolId = a.Id
            INNER JOIN Profil pImprumut ON i.ImprumutatDeId = pImprumut.Id
            LEFT JOIN Profil pPredare ON i.PredatDeId = pPredare.Id
        `;
        
        let countQuery = `SELECT COUNT(*) as total FROM Imprumut i
            INNER JOIN Articol a ON i.ArticolId = a.Id
            INNER JOIN Profil pImprumut ON i.ImprumutatDeId = pImprumut.Id
            LEFT JOIN Profil pPredare ON i.PredatDeId = pPredare.Id`;
        
        const params = [];
        const whereClauses = [];
        
        // Filter by active tab (0 = active, 1 = all)
        if (activeTab === '0') {
            whereClauses.push('i.DataPredare IS NULL');
        }
        
        // Filter by gen
        if (genFilter && genFilter !== 'Toate') {
            whereClauses.push('a.Gen = ?');
            params.push(genFilter);
        }
        
        // Filter by nume articol
        if (numeFilter && numeFilter !== 'Toate') {
            whereClauses.push('a.Nume = ?');
            params.push(numeFilter);
        }
        
        // Filter by search query
        if (searchQuery && searchQuery.trim()) {
            whereClauses.push(`(a.Nume LIKE ? OR CAST(a.Numar AS CHAR) LIKE ? OR 
                CONCAT(pImprumut.Nume, ' ', pImprumut.Prenume) LIKE ? OR 
                CONCAT(pPredare.Nume, ' ', pPredare.Prenume) LIKE ? OR 
                CASE WHEN i.DataPredare IS NULL THEN 'Activ' ELSE 'Predat' END LIKE ?)`);
            const searchParam = `%${searchQuery}%`;
            params.push(searchParam, searchParam, searchParam, searchParam, searchParam);
        }
        
        // Add WHERE clause if there are any conditions
        if (whereClauses.length > 0) {
            const whereClause = ` WHERE ${whereClauses.join(' AND ')}`;
            query += whereClause;
            countQuery += whereClause;
        }
        
        // Add ordering
        query += ` ORDER BY 
            CASE WHEN i.DataPredare IS NULL THEN 0 ELSE 1 END,
            CASE 
                WHEN i.DataPredare IS NULL THEN i.DataImprumut
                ELSE i.DataPredare
            END DESC`;
        
        // Add pagination
        const offset = (page - 1) * pageSize;
        query += ` LIMIT ? OFFSET ?`;
        params.push(pageSize, offset);
        
        try {
            // Get total count
            const countParams = params.slice(0, -2);
            const [countResult] = await db.execute(countQuery, countParams);
            const total = countResult[0].total;
            
            // Get paginated results
            const [results] = await db.execute(query, params);
            
            return {
                data: results,
                total: total,
                page: page,
                pageSize: pageSize,
                totalPages: Math.ceil(total / pageSize)
            };
        } catch (err) {
            throw err;
        }
    },

    getImprumuturiForUser: async (profilId, activeTab = null, searchQuery = null, page = 1, pageSize = 10) => {
        let query = `
            SELECT 
                i.Id,
                pImprumut.Nume AS ImprumutatDeNume,
                pImprumut.Prenume AS ImprumutatDePrenume,
                a.Id AS ArticolId,
                a.Nume AS ArticolNume,
                a.Numar AS ArticolNumar,
                a.Gen AS ArticolGen,
                i.DataImprumut,
                i.DataPredare,
                pPredare.Nume AS PredatDeNume,
                pPredare.Prenume AS PredatDePrenume,
                CASE 
                    WHEN i.DataPredare IS NULL THEN 'Activ'
                    ELSE 'Predat'
                END AS Status
            FROM Imprumut i
            INNER JOIN Articol a ON i.ArticolId = a.Id
            INNER JOIN Profil pImprumut ON i.ImprumutatDeId = pImprumut.Id
            LEFT JOIN Profil pPredare ON i.PredatDeId = pPredare.Id
            WHERE i.ImprumutatDeId = ?
        `;
        
        let countQuery = `SELECT COUNT(*) as total FROM Imprumut i
            INNER JOIN Articol a ON i.ArticolId = a.Id
            INNER JOIN Profil pImprumut ON i.ImprumutatDeId = pImprumut.Id
            LEFT JOIN Profil pPredare ON i.PredatDeId = pPredare.Id
            WHERE i.ImprumutatDeId = ?`;
        
        const params = [profilId];
        
        // Filter by active tab (0 = active/borrowed, 1 = returned)
        if (activeTab === '0') {
            query += ' AND i.DataPredare IS NULL';
            countQuery += ' AND i.DataPredare IS NULL';
        } else if (activeTab === '1') {
            query += ' AND i.DataPredare IS NOT NULL';
            countQuery += ' AND i.DataPredare IS NOT NULL';
        }
        
        // Filter by search query
        if (searchQuery && searchQuery.trim()) {
            const searchClause = ` AND (a.Nume LIKE ? OR CAST(a.Numar AS CHAR) LIKE ? OR 
                a.Gen LIKE ? OR 
                CONCAT(pPredare.Nume, ' ', pPredare.Prenume) LIKE ? OR 
                CASE WHEN i.DataPredare IS NULL THEN 'Activ' ELSE 'Predat' END LIKE ?)`;
            query += searchClause;
            countQuery += searchClause;
            const searchParam = `%${searchQuery}%`;
            params.push(searchParam, searchParam, searchParam, searchParam, searchParam);
        }
        
        // Add ordering
        query += ` ORDER BY 
            CASE WHEN i.DataPredare IS NULL THEN 0 ELSE 1 END,
            CASE 
                WHEN i.DataPredare IS NULL THEN i.DataImprumut
                ELSE i.DataPredare
            END DESC`;
        
        // Add pagination
        const offset = (page - 1) * pageSize;
        query += ` LIMIT ? OFFSET ?`;
        params.push(pageSize, offset);
        
        try {
            // Get total count
            const countParams = params.slice(0, -2);
            const [countResult] = await db.execute(countQuery, countParams);
            const total = countResult[0].total;
            
            // Get paginated results
            const [results] = await db.execute(query, params);
            
            return {
                data: results,
                total: total,
                page: page,
                pageSize: pageSize,
                totalPages: Math.ceil(total / pageSize)
            };
        } catch (err) {
            throw err;
        }
    },

    validateArticole: async (articoleIds) => {
        if (!articoleIds || articoleIds.length === 0) {
            return [];
        }

        const placeholders = articoleIds.map(() => '?').join(',');
        const query = `
            SELECT 
                a.Id,
                a.Status,
                p.Nume,
                p.Prenume
            FROM Articol a
            LEFT JOIN Imprumut i ON a.Id = i.ArticolId AND i.DataPredare IS NULL
            LEFT JOIN Profil p ON i.ImprumutatDeId = p.Id
            WHERE a.Id IN (${placeholders})
        `;
        
        try {
            const [results] = await db.execute(query, articoleIds);
            return results;
        } catch (err) {
            throw err;
        }
    },

    creazaImprumut: async (profilId, articole, dataImprumut) => {
        const connection = await db.getConnection();
        try {
            await connection.beginTransaction();
            
            const imprumutIds = [];
            
            // Validate that none of the articles are already borrowed
            if (articole.length > 0) {
                const articoleIds = articole.map(a => a.Id);
                const placeholders = articoleIds.map(() => '?').join(', ');
                const checkQuery = `
                    SELECT ArticolId 
                    FROM Imprumut 
                    WHERE ArticolId IN (${placeholders}) AND DataPredare IS NULL
                `;
                const [alreadyBorrowed] = await connection.execute(checkQuery, articoleIds);
                
                if (alreadyBorrowed.length > 0) {
                    const borrowedIds = alreadyBorrowed.map(row => row.ArticolId).join(', ');
                    throw new Error(`Articolele [${borrowedIds}] sunt deja împrumutate`);
                }
            }
            
            // Create an entry in Imprumut for each article
            for (const articol of articole) {
                // Insert into Imprumut table
                const queryImprumut = `INSERT INTO Imprumut (ArticolId, ImprumutatDeId, DataImprumut) 
                                       VALUES (?, ?, ?)`;
                const [resultImprumut] = await connection.execute(queryImprumut, [
                    articol.Id,
                    profilId,
                    dataImprumut
                ]);
                
                imprumutIds.push(resultImprumut.insertId);
                
                // Update Articol status to 'Imprumutat' only after successful insert
                const queryArticol = `UPDATE Articol 
                                      SET Status = 'Imprumutat', DataActualizare = ?
                                      WHERE Id = ?`;
                await connection.execute(queryArticol, [dataImprumut, articol.Id]);
            }
            
            await connection.commit();
            return imprumutIds;
        } catch (err) {
            await connection.rollback();
            throw err;
        } finally {
            connection.release();
        }
    },

    getActiveLoansForUser: async (profilId) => {
        const query = `
            SELECT 
                i.Id,
                i.ArticolId,
                a.Nume,
                a.Numar,
                a.Gen
            FROM Imprumut i
            INNER JOIN Articol a ON i.ArticolId = a.Id
            WHERE i.ImprumutatDeId = ? AND i.DataPredare IS NULL
            ORDER BY a.Gen, a.Nume
        `;
        
        try {
            const [results] = await db.execute(query, [profilId]);
            return results;
        } catch (err) {
            throw err;
        }
    },

    transferImprumuturi: async (fromProfilId, toProfilId, selectedArticleIds = null) => {
        const connection = await db.getConnection();
        
        try {
            await connection.beginTransaction();
            
            // Step 1: Fetch active loans for source user (filtered by selectedArticleIds if provided)
            let fetchQuery = `
                SELECT 
                    i.Id as ImprumutId,
                    i.ArticolId,
                    a.Nume,
                    a.Numar,
                    a.Gen
                FROM Imprumut i
                INNER JOIN Articol a ON i.ArticolId = a.Id
                WHERE i.ImprumutatDeId = ? AND i.DataPredare IS NULL
            `;
            
            let queryParams = [fromProfilId];
            
            if (selectedArticleIds && selectedArticleIds.length > 0) {
                const placeholders = selectedArticleIds.map(() => '?').join(',');
                fetchQuery += ` AND i.ArticolId IN (${placeholders})`;
                queryParams.push(...selectedArticleIds);
            }
            
            const [activeLoans] = await connection.execute(fetchQuery, queryParams);
            
            if (activeLoans.length === 0) {
                throw new Error('No active loans found for selected articles');
            }
            
            const articleIds = activeLoans.map(loan => loan.ArticolId);
            
            // Step 2: Re-validate - check if destination user has conflicts
            const placeholders = articleIds.map(() => '?').join(',');
            const conflictQuery = `
                SELECT a.Id, a.Nume, a.Numar
                FROM Imprumut i
                INNER JOIN Articol a ON i.ArticolId = a.Id
                WHERE i.ImprumutatDeId = ? 
                AND i.ArticolId IN (${placeholders})
                AND i.DataPredare IS NULL
            `;
            const [conflicts] = await connection.execute(conflictQuery, [toProfilId, ...articleIds]);
            
            if (conflicts.length > 0) {
                const conflictNames = conflicts.map(c => `${c.Nume} (${c.Numar})`).join(', ');
                throw new Error(`Destination user already has these articles: ${conflictNames}`);
            }
            
            // Step 3: Re-validate - ensure all source loans still exist (concurrent modification check)
            const imprumutIds = activeLoans.map(loan => loan.ImprumutId);
            const imprumutPlaceholders = imprumutIds.map(() => '?').join(',');
            const revalidateQuery = `
                SELECT COUNT(*) as count
                FROM Imprumut
                WHERE Id IN (${imprumutPlaceholders})
                AND ImprumutatDeId = ?
                AND DataPredare IS NULL
            `;
            const [revalidate] = await connection.execute(revalidateQuery, [...imprumutIds, fromProfilId]);
            
            if (revalidate[0].count !== activeLoans.length) {
                throw new Error('Some loans were modified during transfer. Please retry.');
            }
            
            // Step 4: Mark all as returned (PredatDeId = source user)
            const now = new Date();
            const dataPredare = new Date(now.getTime() - (now.getTimezoneOffset() * 60000))
                .toISOString()
                .slice(0, 19)
                .replace('T', ' ');
            
            const updateQuery = `
                UPDATE Imprumut 
                SET DataPredare = ?, PredatDeId = ?
                WHERE Id IN (${imprumutPlaceholders})
            `;
            await connection.execute(updateQuery, [dataPredare, fromProfilId, ...imprumutIds]);
            
            // Step 5: Create new loans for destination user
            const dataImprumut = dataPredare;
            
            for (const loan of activeLoans) {
                const insertQuery = `
                    INSERT INTO Imprumut (ArticolId, ImprumutatDeId, DataImprumut)
                    VALUES (?, ?, ?)
                `;
                await connection.execute(insertQuery, [loan.ArticolId, toProfilId, dataImprumut]);
            }
            
            await connection.commit();
            
            return {
                count: activeLoans.length,
                articles: activeLoans
            };
        } catch (err) {
            await connection.rollback();
            throw err;
        } finally {
            connection.release();
        }
    },

    getDistinctNumeFromImprumuturi: async () => {
        const query = `
            SELECT DISTINCT a.Nume 
            FROM Imprumut i
            INNER JOIN Articol a ON i.ArticolId = a.Id
            ORDER BY a.Nume ASC
        `;
        
        try {
            const [results] = await db.execute(query);
            return results.map(row => row.Nume);
        } catch (err) {
            throw err;
        }
    }
}
