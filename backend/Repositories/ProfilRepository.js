import db from '../config/db.js';

export const ProfilRepository = {
    vizualizeazaListaProfile: async (search = '') => {
        let query = 'SELECT * FROM Profil';
        const params = [];
        
        if (search && search.length >= 2) {
            query = `
                SELECT * FROM Profil
                WHERE Nume LIKE ? OR Prenume LIKE ? OR NumarCostum LIKE ?
                ORDER BY 
                    CASE 
                        WHEN Nume = ? OR Prenume = ? OR NumarCostum = ? THEN 1
                        WHEN Nume LIKE ? OR Prenume LIKE ? OR NumarCostum LIKE ? THEN 2
                        ELSE 3
                    END,
                    Nume, Prenume
                LIMIT 20
            `;
            const searchPattern = `%${search}%`;
            const searchStart = `${search}%`;
            // Pentru LIKE patterns
            params.push(searchPattern, searchPattern, searchPattern);
            // Pentru exact match
            params.push(search, search, search);
            // Pentru starts with
            params.push(searchStart, searchStart, searchStart);
        }
        
        try {
            const [results] = await db.execute(query, params);
            return results;
        } catch (err) {
            throw err;
        }
    },
}