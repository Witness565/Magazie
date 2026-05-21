import db from '../config/db.js';

export const AuditRepository = {
    /**
     * Înregistrează o acțiune în AuditLog.
     * Nu aruncă excepție – eșecul auditului nu trebuie să blocheze operația principală.
     */
    logAction: async ({ actiune, entitate, entitateId = null, detalii = null, utilizatorId = null }) => {
        try {
            const query = `
                INSERT INTO AuditLog (UtilizatorId, Actiune, Entitate, EntitateId, Detalii)
                VALUES (?, ?, ?, ?, ?)
            `;
            await db.execute(query, [
                utilizatorId || null,
                actiune,
                entitate,
                entitateId != null ? String(entitateId) : null,
                detalii != null ? JSON.stringify(detalii) : null
            ]);
        } catch (err) {
            console.error('[AuditLog] Eroare la înregistrarea acțiunii:', err.message);
        }
    }
};
