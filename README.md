# 📦 Magazie Smart - Doina Timișului

Sistem modern de gestionare a costumelor populare pentru Ansamblul "Doina Timișului". Aplicație web full-stack care permite administrarea eficientă a împrumuturilor de costume, inventarul complet și gestionarea membrilor ansamblului.

## 🎯 Despre Proiect

**Magazie Smart** este o aplicație web dezvoltată pentru a simplifica procesul de gestionare a costumelor populare. Oferă funcționalități complete pentru:

- 👔 **Gestionare Costume**: Inventar complet cu cod de bare, măsuri și detalii
- 🔄 **Împrumuturi**: Evidență clară a tuturor împrumuturilor active și istoric complet
- 👥 **Utilizatori**: Gestionare membri, profile personalizate și drepturi de acces
- 📊 **Rapoarte**: Vizualizare statistici și istoric detaliat
- 📱 **Scanner Coduri de Bare**: Integrare pentru identificare rapidă

## 🛠️ Tehnologii Folosite

### Backend
- **Node.js** + **Express.js** - Server API REST
- **MySQL** - Bază de date relațională
- **JWT** - Autentificare securizată
- **bcrypt** - Criptare parole

### Frontend
- **React 18** + **TypeScript** - Framework UI modern
- **Material-UI (MUI)** - Componente UI
- **React Router** - Navigare
- **Axios** - Comunicare HTTP
- **Context API** - Management state

## 📋 Cerințe de Sistem

Înainte de a începe, asigură-te că ai instalate următoarele:

- **Node.js** (versiunea 16 sau mai nouă) - [Descarcă aici](https://nodejs.org/)
- **npm** (vine cu Node.js) sau **yarn**
- **XAMPP** (pentru MySQL și phpMyAdmin) - [Descarcă aici](https://www.apachefriends.org/)
  - Alternativ: **MySQL** standalone (versiunea 8.0 sau mai nouă) - [Descarcă aici](https://dev.mysql.com/downloads/mysql/)
- **Git** - [Descarcă aici](https://git-scm.com/)

> **💡 Recomandare**: XAMPP este recomandat pentru dezvoltare locală deoarece include MySQL, phpMyAdmin (pentru gestionare vizuală a bazei de date) și este foarte ușor de instalat și configurat.

## 🚀 Instalare și Configurare Locală

### Pasul 1: Clonează Repository-ul

```bash
git clone <URL_REPOSITORY>
cd Magazie-DT
```

### Pasul 2: Configurare Bază de Date (XAMPP)

#### A. Pornește XAMPP și MySQL

1. **Deschide XAMPP Control Panel**
2. **Pornește modulul MySQL** (apasă butonul "Start" lângă MySQL)
3. **Verifică că MySQL rulează** (butonul devine verde)

#### B. Creează Baza de Date

**Opțiunea 1: Prin phpMyAdmin (Recomandat - Interfață Vizuală)**

1. Deschide browser-ul și accesează: [http://localhost/phpmyadmin](http://localhost/phpmyadmin)
2. Click pe tab-ul **"Databases"** (Baze de date)
3. În câmpul "Create database", scrie: `magazie_costume`
4. Alege "Collation": `utf8mb4_general_ci` (pentru suport diacritice)
5. Click pe **"Create"**

**Opțiunea 2: Prin Linie de Comandă**

1. Deschide terminal/PowerShell în directorul XAMPP (de obicei `C:\xampp`)
2. Conectează-te la MySQL:
```bash
# Windows
mysql\bin\mysql -u root -p

# Apasă Enter (parola default este goală)
```
3. Creează baza de date:
```sql
CREATE DATABASE magazie_costume CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
```

#### C. Importă Structura Tabelelor (dacă există fișier SQL)

**Prin phpMyAdmin:**
1. Selectează baza de date `magazie_costume` din panoul stâng
2. Click pe tab-ul **"Import"**
3. Click pe **"Choose File"** și selectează fișierul SQL cu schema
4. Click pe **"Go"** (Execute)

**Prin Linie de Comandă:**
```bash
mysql\bin\mysql -u root magazie_costume < path\to\schema.sql
```

#### D. Configurare Utilizator (Opțional, pentru securitate)

```sql
CREATE USER 'magazie_user'@'localhost' IDENTIFIED BY 'parola_sigura';
GRANT ALL PRIVILEGES ON magazie_costume.* TO 'magazie_user'@'localhost';
FLUSH PRIVILEGES;
```

> **💡 Notă**: Pentru dezvoltare locală, poți folosi utilizatorul default `root` fără parolă (configurația implicită XAMPP).

### Pasul 3: Configurare Backend

1. **Navighează în directorul backend**:
```bash
cd backend
```

2. **Instalează dependențele**:
```bash
npm install
```

3. **Creează fișierul `.env`** în directorul `backend/`:
```bash
# Linux/Mac
touch .env

# Windows (PowerShell)
New-Item .env -ItemType File
```

4. **Configurează variabilele de mediu** în fișierul `.env`:

**Pentru XAMPP (configurație implicită):**
```env
# Configurare Bază de Date (XAMPP)
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=magazie_costume
DB_PORT=3306

# Configurare Server
PORT=5000
NODE_ENV=development

# JWT Secret (generează o cheie puternică)
JWT_SECRET=cheie_secreta_foarte_complexa_si_sigura_12345

# CORS (dacă frontend rulează pe alt port)
CORS_ORIGIN=http://localhost:3000
```

**SAU pentru MySQL Standalone (cu utilizator custom):**
```env
# Configurare Bază de Date (MySQL Standalone)
DB_HOST=localhost
DB_USER=magazie_user
DB_PASSWORD=parola_sigura
DB_NAME=magazie_costume
DB_PORT=3306

# Configurare Server
PORT=5000
NODE_ENV=development

# JWT Secret (generează o cheie puternică)
JWT_SECRET=cheie_secreta_foarte_complexa_si_sigura_12345

# CORS (dacă frontend rulează pe alt port)
CORS_ORIGIN=http://localhost:3000
```

> **💡 Sfat**: Pentru JWT_SECRET, folosește o valoare aleatoare și complexă. Poți genera una cu: `node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"`
> 
> **⚠️ Notă XAMPP**: Configurația implicită XAMPP folosește utilizatorul `root` fără parolă (câmpul `DB_PASSWORD` rămâne gol)

5. **Pornește serverul backend**:
```bash
# Modul dezvoltare (cu auto-reload)
npm run dev

# SAU modul producție
npm start
```

Serverul backend va rula la: **http://localhost:5000**

### Pasul 4: Configurare Frontend

1. **Deschide un terminal nou** și navighează în directorul frontend:
```bash
cd frontend
```

2. **Instalează dependențele**:
```bash
npm install
```

3. **Configurează URL-ul API-ului** (opțional):

Dacă backend-ul rulează pe un alt port sau adresă, actualizează fișierul [`frontend/src/axiosConfig.ts`](frontend/src/axiosConfig.ts):

```typescript
const API_BASE_URL = 'http://localhost:5000/api';
```

4. **Pornește serverul de dezvoltare**:
```bash
npm start
```

Frontend-ul va rula la: **http://localhost:3000**

Browser-ul se va deschide automat. Dacă nu, accesează manual: [http://localhost:3000](http://localhost:3000)

## ▶️ Rulare Rapidă (Quick Start)

După configurarea inițială, pentru a porni aplicația:

1. **Pornește XAMPP**:
   - Deschide XAMPP Control Panel
   - Start la modulul **MySQL**
   - Verifică că este verde (rulează)

2. **Terminal 1 - Backend**:
```bash
cd backend
npm run dev
```

3. **Terminal 2 - Frontend**:
```bash
cd frontend
npm start
```

4. **Accesează aplicația**: [http://localhost:3000](http://localhost:3000)

## 🏗️ Build pentru Producție

### Backend

Backend-ul poate fi rulat direct în producție:

```bash
cd backend
npm start
```

> **Notă**: Setează `NODE_ENV=production` în fișierul `.env` pentru modul producție.

### Frontend

Creează un build optimizat pentru producție:

```bash
cd frontend
npm run build
```

Fișierele optimizate vor fi generate în directorul `frontend/build/`. Acestea pot fi servite de:
- Orice server web static (nginx, Apache)
- Backend-ul Express (adaugă middleware pentru servire fișiere statice)
- Servicii de hosting (Netlify, Vercel, etc.)

#### Servire Build cu Express

Adaugă următoarele în `backend/index.js` pentru a servi frontend-ul:

```javascript
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// ... alte middleware și rute ...

// Servește fișierele statice ale frontend-ului
app.use(express.static(path.join(__dirname, '../frontend/build')));

// Redirecționează toate cererile către index.html pentru React Router
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/build/index.html'));
});
```

## 📁 Structura Proiectului

```
Magazie-DT/
├── backend/              # Server Node.js + Express
│   ├── config/          # Configurări (bază de date, etc.)
│   ├── Controllers/     # Logica business
│   ├── Repositories/    # Interacțiuni cu baza de date
│   ├── Routes/          # Definirea rutelor API
│   ├── Helpers/         # Utilități (autentificare, validări)
│   ├── index.js         # Entry point server
│   └── package.json
│
├── frontend/            # Aplicație React + TypeScript
│   ├── public/          # Resurse statice
│   ├── src/
│   │   ├── components/  # Componente React reutilizabile
│   │   ├── pages/       # Pagini principale
│   │   ├── context/     # Context providers (state global)
│   │   ├── hooks/       # Custom React hooks
│   │   ├── services/    # Servicii API (axios)
│   │   ├── types/       # TypeScript types & interfaces
│   │   └── utils/       # Funcții utilitate
│   ├── build/           # Build producție (generat)
│   └── package.json
│
└── docs/                # Documentație completă
    ├── README.md
    ├── MANUAL_ADMINISTRATOR.md
    ├── MANUAL_UTILIZATOR.md
    └── images/
```

## 📚 Documentație Completă

Pentru instrucțiuni detaliate de utilizare, consultă:

- **[📖 Documentație Generală](docs/README.md)** - Index documentație
- **[👨‍💼 Manual Administrator](docs/MANUAL_ADMINISTRATOR.md)** - Ghid complet pentru administratori (60+ pagini)
- **[👥 Manual Utilizator](docs/MANUAL_UTILIZATOR.md)** - Ghid pentru membri (30+ pagini)

## 🔐 Acces Inițial

După configurarea bazei de date, va trebui să creezi primul utilizator administrator:

### Opțiunea 1: Direct în Baza de Date

```sql
USE magazie_costume;

-- Inserează un utilizator admin
-- Parola 'admin123' va fi criptată în aplicație
INSERT INTO utilizatori (nume, prenume, email, telefon, username, password, tip_utilizator)
VALUES ('Admin', 'Sistem', 'admin@doina.ro', '0700000000', 'admin', '$2b$10$...hash...', 'admin');
```

### Opțiunea 2: Script de Migrare

Verifică dacă există un script `migrate-passwords.js` sau alte scripturi de inițializare în directorul backend.

## 🐛 Rezolvare Probleme (Troubleshooting)

### XAMPP - MySQL nu pornește

- **Port 3306 ocupat**: Alt serviciu MySQL rulează deja. Oprește celălalt serviciu sau schimbă portul în XAMPP
  - XAMPP Control Panel → Config (MySQL) → my.ini → schimbă `port=3306` cu alt port
- **Eroare Apache conflictă cu MySQL**: Verifică că Apache nu blochează alte servicii
- **MySQL crashes**: Verifică logurile în XAMPP Control Panel → Logs → MySQL
- **Service nu se instalează**: Rulează XAMPP Control Panel ca Administrator (click dreapta → Run as Administrator)

### Backend nu pornește

- **Verifică conexiunea MySQL**: Asigură-te că MySQL rulează în XAMPP (indicator verde) și credențialele din `.env` sunt corecte
- **Eroare "Access denied for user"**: Verifică că `DB_USER` și `DB_PASSWORD` din `.env` sunt corecte (pentru XAMPP: `root` și parolă goală)
- **Eroare "Unknown database"**: Baza de date nu există. Creează-o în phpMyAdmin
- **Port ocupat**: Schimbă portul în `.env` dacă 5000 este folosit de altă aplicație
- **Lipsesc dependențe**: Rulează din nou `npm install` în `backend/`

### Frontend nu se conectează la backend

- **Verifică URL-ul API**: Asigură-te că `axiosConfig.ts` pointează la portul corect
- **CORS errors**: Verifică configurarea CORS în backend
- **Backend nu rulează**: Asigură-te că serverul backend este pornit

### Erori la instalare dependențe

- **Node.js versiune veche**: Actualizează la Node.js 16+
- **Permisiuni**: Rulează terminal ca administrator (Windows) sau folosește `sudo` (Linux/Mac)
- **Cache npm corupt**: Șterge `node_modules` și `package-lock.json`, apoi `npm install`

## 🤝 Contribuții

Pentru contribuții la proiect:

1. Creează o ramură nouă: `git checkout -b feature/nume-feature`
2. Commit modificări: `git commit -m 'Adaugă feature nou'`
3. Push: `git push origin feature/nume-feature`
4. Deschide un Pull Request

## 📝 Licență

Acest proiect este dezvoltat pentru Ansamblul "Doina Timișului". Toate drepturile rezervate.

## 📧 Contact

Pentru suport sau întrebări, contactați administratorul sistemului.

---

**Dezvoltat cu ❤️ pentru Ansamblul "Doina Timișului"**
