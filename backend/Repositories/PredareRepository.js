import db from '../config/db.js';

export const PredareRepository = {
    validateReturns: async (articoleIds) => {
        if (!articoleIds || articoleIds.length === 0) {
            return [];
        }

        const placeholders = articoleIds.map(() => '?').join(',');
        const query = `
            SELECT 
                a.Id,
                a.Status,
                p.Nume,
                p.Prenume,
                p.Id AS ImprumutatDeId,
                i.DataImprumut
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

    predaCostume: async (predatDeId, normalReturns, auditItems, dataPredare) => {
        const connection = await db.getConnection();
        try {
            await connection.beginTransaction();
            
            // Process normal returns (articles with status 'Imprumutat')
            if (normalReturns && normalReturns.length > 0) {
                for (const articolId of normalReturns) {
                    // Update the active Imprumut record
                    const queryUpdateImprumut = `
                        UPDATE Imprumut 
                        SET DataPredare = ?, PredatDeId = ?
                        WHERE ArticolId = ? AND DataPredare IS NULL
                    `;
                    await connection.execute(queryUpdateImprumut, [
                        dataPredare,
                        predatDeId,
                        articolId
                    ]);
                    
                    // Update Articol status to 'Magazie'
                    const queryUpdateArticol = `
                        UPDATE Articol 
                        SET Status = 'Magazie', DataActualizare = ?
                        WHERE Id = ?
                    `;
                    await connection.execute(queryUpdateArticol, [dataPredare, articolId]);
                }
            }
            
            // Process audit items (articles with status 'Magazie')
            if (auditItems && auditItems.length > 0) {
                for (const item of auditItems) {
                    // Insert a closed Imprumut record for auditing
                    const queryInsertImprumut = `
                        INSERT INTO Imprumut (ArticolId, ImprumutatDeId, DataImprumut, DataPredare, PredatDeId) 
                        VALUES (?, ?, ?, ?, ?)
                    `;
                    await connection.execute(queryInsertImprumut, [
                        item.articolId,
                        predatDeId,  // Same person who borrowed and returned for audit
                        item.dataImprumut,
                        dataPredare,
                        predatDeId
                    ]);
                    
                    // Note: Articol status remains 'Magazie' - no update needed
                }
            }
            
            await connection.commit();
            return { success: true };
        } catch (err) {
            await connection.rollback();
            throw err;
        } finally {
            connection.release();
        }
    }
}
