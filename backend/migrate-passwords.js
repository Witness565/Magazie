// Script de migrare pentru hash-uirea parolelor existente
// IMPORTANT: Rulează acest script O SINGURĂ DATĂ după deployment-ul noului cod cu bcryptjs
// Folosește: npm run migrate-passwords -- --confirm
// sau: node migrate-passwords.js --confirm
//
// Configurație: Folosește variabilele de mediu din fișierul .env:
// - DB_HOST, DB_USER, DB_PASSWORD, DB_NAME

import bcryptjs from 'bcryptjs';
import db from './config/db.js';

const SALT_ROUNDS = 10;

async function migratePasswords() {
    let connection;
    
    try {
        console.log('🔄 Începe migrarea parolelor...\n');
        
        connection = await db.getConnection();
        
        // Selectează toți utilizatorii
        const [users] = await connection.query(
            'SELECT Id, NumeUtilizator, Parola FROM Utilizator'
        );
        
        if (users.length === 0) {
            console.log('ℹ️  Nu există utilizatori în baza de date.');
            return;
        }
        
        console.log(`📊 Găsit ${users.length} utilizatori\n`);
        
        let migratedCount = 0;
        let skippedCount = 0;
        let errorCount = 0;
        
        for (const user of users) {
            try {
                // Verifică dacă parola este deja hashată (bcrypt hash începe cu $2a$, $2b$, sau $2y$)
                if (user.Parola && user.Parola.match(/^\$2[aby]\$/)) {
                    console.log(`⏭️  ${user.NumeUtilizator}: Parolă deja hashată, se sare`);
                    skippedCount++;
                    continue;
                }
                
                // Hash parola plain text
                const hashedPassword = await bcryptjs.hash(user.Parola, SALT_ROUNDS);
                
                // Actualizează în baza de date
                await connection.query(
                    'UPDATE Utilizator SET Parola = ? WHERE Id = ?',
                    [hashedPassword, user.Id]
                );
                
                console.log(`✅ ${user.NumeUtilizator}: Parolă migrată cu succes`);
                migratedCount++;
                
            } catch (error) {
                console.error(`❌ ${user.NumeUtilizator}: Eroare - ${error.message}`);
                errorCount++;
            }
        }
        
        console.log('\n' + '='.repeat(50));
        console.log('📈 REZUMAT MIGRARE:');
        console.log(`   ✅ Migrate cu succes: ${migratedCount}`);
        console.log(`   ⏭️  Sărite (deja hashate): ${skippedCount}`);
        console.log(`   ❌ Erori: ${errorCount}`);
        console.log(`   📊 Total utilizatori: ${users.length}`);
        console.log('='.repeat(50) + '\n');
        
        if (errorCount > 0) {
            console.log('⚠️  ATENȚIE: Au existat erori. Verifică log-urile de mai sus.');
        } else if (migratedCount > 0) {
            console.log('🎉 Migrare completată cu succes! Toate parolele sunt acum securizate.');
        } else {
            console.log('ℹ️  Nicio parolă nu a trebuit migrată.');
        }
        
    } catch (error) {
        console.error('\n❌ EROARE CRITICĂ:', error.message);
        console.error('Stack:', error.stack);
        process.exit(1);
    } finally {
        if (connection) {
            connection.release();
        }
        // Închide pool-ul de conexiuni
        await db.end();
        console.log('\n✅ Conexiunea la baza de date închisă.');
    }
}

// Confirmă înainte de executare
console.log('⚠️  ATENȚIE: Acest script va modifica parolele în baza de date!');
console.log('📋 Asigură-te că ai făcut backup la baza de date înainte de a continua.\n');

// Verifică dacă se rulează cu flag de confirmare
const confirmFlag = process.argv.includes('--confirm');

if (!confirmFlag) {
    console.log('❌ Pentru a rula scriptul, adaugă flag-ul --confirm:');
    console.log('   node migrate-passwords.js --confirm\n');
    process.exit(0);
}

// Rulează migrarea
migratePasswords();
