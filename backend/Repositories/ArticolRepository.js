import db from '../config/db.js';

export const ArticolRepository = {
    getAllArticole: async (status = null, gen = null, nume = null, searchQuery = null, page = 1, pageSize = 10) => {
        let query = `
            SELECT 
                Id,
                Nume,
                Numar,
                Gen,
                Status,
                DataActualizare,
                Observatii
            FROM Articol
        `;
        
        let countQuery = `SELECT COUNT(*) as total FROM Articol`;
        const params = [];
        const whereClauses = [];
        
        // Filter by status
        if (status && status !== 'Toate') {
            whereClauses.push('Status = ?');
            params.push(status);
        }
        
        // Filter by gen
        if (gen && gen !== 'Toate') {
            whereClauses.push('Gen = ?');
            params.push(gen);
        }
        
        // Filter by nume
        if (nume && nume !== 'Toate') {
            whereClauses.push('Nume = ?');
            params.push(nume);
        }
        
        // Filter by search query (for ID and Numar only)
        if (searchQuery && searchQuery.trim()) {
            whereClauses.push('(Id LIKE ? OR CAST(Numar AS CHAR) LIKE ?)');
            const searchParam = `%${searchQuery}%`;
            params.push(searchParam, searchParam);
        }
        
        // Add WHERE clause if there are any conditions
        if (whereClauses.length > 0) {
            const whereClause = ` WHERE ${whereClauses.join(' AND ')}`;
            query += whereClause;
            countQuery += whereClause;
        }
        
        // Add ordering
        query += ` ORDER BY Numar ASC, Nume ASC`;
        
        // Add pagination
        const offset = (page - 1) * pageSize;
        query += ` LIMIT ? OFFSET ?`;
        params.push(pageSize, offset);
        
        try {
            // Get total count (use same params except LIMIT/OFFSET)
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

    updateArticol: async (id, nume, numar, gen, observatii) => {
        const query = `
            UPDATE Articol 
            SET Nume = ?, Numar = ?, Gen = ?, Observatii = ?, DataActualizare = NOW()
            WHERE Id = ?
        `;
        
        try {
            const [result] = await db.execute(query, [nume, numar, gen, observatii ?? null, id]);
            
            if (result.affectedRows === 0) {
                throw new Error('Articol not found');
            }
            
            // Return updated article
            const [updated] = await db.execute(
                'SELECT Id, Nume, Numar, Gen, Status, DataActualizare, Observatii FROM Articol WHERE Id = ?',
                [id]
            );
            
            return updated[0];
        } catch (err) {
            throw err;
        }
    },

    deleteArticol: async (id) => {
        try {
            // Check if article exists and get its status
            const [article] = await db.execute(
                'SELECT Id, Status FROM Articol WHERE Id = ?',
                [id]
            );
            
            if (article.length === 0) {
                throw new Error('Articol not found');
            }
            
            // Check if article is borrowed
            if (article[0].Status === 'Imprumutat') {
                throw new Error('Cannot delete borrowed article');
            }
            
            // Delete the article
            const [result] = await db.execute(
                'DELETE FROM Articol WHERE Id = ?',
                [id]
            );
            
            return { success: true };
        } catch (err) {
            throw err;
        }
    },

    createArticol: async (id, nume, numar, gen, observatii) => {
        try {
            // Check if article with this ID already exists
            const [existing] = await db.execute(
                'SELECT Id FROM Articol WHERE Id = ?',
                [id]
            );
            
            if (existing.length > 0) {
                throw new Error('Article with this ID already exists');
            }
            
            // Insert new article
            const query = `
                INSERT INTO Articol (Id, Nume, Numar, Gen, Status, DataActualizare, Observatii)
                VALUES (?, ?, ?, ?, 'Magazie', NOW(), ?)
            `;
            
            await db.execute(query, [id, nume, numar, gen, observatii ?? null]);
            
            // Return created article
            const [created] = await db.execute(
                'SELECT Id, Nume, Numar, Gen, Status, DataActualizare, Observatii FROM Articol WHERE Id = ?',
                [id]
            );
            
            return created[0];
        } catch (err) {
            throw err;
        }
    },

    getDistinctNume: async () => {
        const query = `
            SELECT DISTINCT Nume 
            FROM Articol 
            ORDER BY Nume ASC
        `;
        
        try {
            const [results] = await db.execute(query);
            return results.map(row => row.Nume);
        } catch (err) {
            throw err;
        }
    }
};
