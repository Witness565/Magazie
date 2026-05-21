# 📚 Documentație Magazie Smart

Bine ați venit la documentația aplicației **Magazie Smart** - sistemul de gestionare a costumelor populare pentru Ansamblul "Doina Timișului".

---

## 📖 Manuale de Utilizare Disponibile

Avem **două manuale complete** adaptate pentru diferitele tipuri de utilizatori:

### 👨‍💼 [Manual pentru Administratori](MANUAL_ADMINISTRATOR.md)

**Pentru cine:** Administratori ai magaziei de costume

**Conținut:**
- ✅ Gestionarea împrumuturilor de costume
- ✅ Primirea înapoi a costumelor (predări)
- ✅ Transferuri de costume între membri
- ✅ Gestionarea inventarului complet (adăugare/editare/ștergere articole)
- ✅ Gestionarea utilizatorilor și conturilor
- ✅ Vizualizarea tuturor împrumuturilor active și a istoricului
- ✅ Funcții avansate de filtrare și căutare
- ✅ Scanare coduri de bare și introducere manuală

**Pagini:** ~60+ pagini cu ilustrații  
**Timp de citire:** ~45 minute (citire completă)

👉 **[Accesează Manualul pentru Administratori →](MANUAL_ADMINISTRATOR.md)**

---

### 👥 [Manual pentru Membri](MANUAL_UTILIZATOR.md)

**Pentru cine:** Membrii ansamblului (utilizatori simpli)

**Conținut:**
- ✅ Autentificare și gestionarea contului personal
- ✅ Vizualizarea costumelor proprii împrumutate
- ✅ Consultarea istoricului personal
- ✅ Explorarea magaziei complete (read-only)
- ✅ Modificarea datelor personale (telefon, email)
- ✅ Schimbarea parolei
- ✅ Funcții de căutare și filtrare

**Pagini:** ~30+ pagini cu ilustrații  
**Timp de citire:** ~20 minute (citire completă)

👉 **[Accesează Manualul pentru Membri →](MANUAL_UTILIZATOR.md)**

---

## 🎯 Care Manual Este Pentru Tine?

| Dacă tu... | Citește... |
|------------|------------|
| **Gestionezi magazia** de costume | [Manual Administrator](MANUAL_ADMINISTRATOR.md) |
| **Dai și primești** costume de la/către membri | [Manual Administrator](MANUAL_ADMINISTRATOR.md) |
| **Administrezi** utilizatorii și conturile | [Manual Administrator](MANUAL_ADMINISTRATOR.md) |
| **Adaugi/modifici** articole în inventar | [Manual Administrator](MANUAL_ADMINISTRATOR.md) |
| Ești **membru** al ansamblului și vrei să îți vezi costumele | [Manual Utilizator](MANUAL_UTILIZATOR.md) |
| Vrei doar să **explorezi** ce costume sunt disponibile | [Manual Utilizator](MANUAL_UTILIZATOR.md) |
| Trebuie să îți **schimbi parola** sau datele personale | [Manual Utilizator](MANUAL_UTILIZATOR.md) |

---

## 🖼️ Despre Imagini în Documentație

Ambele manuale conțin **referințe către screenshot-uri** (capturi de ecran) care ilustrează fiecare funcționalitate.

### 📂 Structura Folderelor pentru Imagini

```
docs/
├── MANUAL_ADMINISTRATOR.md
├── MANUAL_UTILIZATOR.md
├── README.md (acest fișier)
└── images/
    ├── admin/           ← Screenshot-uri pentru manualul de admin
    │   ├── dashboard-overview.png
    │   ├── login-screen.png
    │   ├── borrow-screen.png
    │   └── ...
    └── user/            ← Screenshot-uri pentru manualul de user
        ├── dashboard-overview.png
        ├── login-screen.png
        ├── my-costumes.png
        └── ...
```

### 📸 Cum Adaugi Screenshot-urile

**Pasul 1:** Fă capturi de ecran din aplicație pentru fiecare funcționalitate

**Pasul 2:** Salvează imaginile în folderul corespunzător:
- Screenshot-uri pentru admin → `docs/images/admin/`
- Screenshot-uri pentru utilizatori → `docs/images/user/`

**Pasul 3:** Numele fișierelor trebuie să corespundă cu cele menționate în manuale
- Exemplu: `dashboard-overview.png`, `login-screen.png`, etc.

**Pasul 4:** Verifică că toate imaginile menționate în documente există și sunt corecte

> 💡 **Sfat:** Folosește nume descriptive pentru imagini care reflectă conținutul lor (ex: `add-article-button.png` în loc de `image1.png`)

---

## 🎭 Despre Aplicație

**Magazie Smart** este o aplicație web modernă pentru gestionarea costumelor populare românești ale Ansamblului "Doina Timișului".

### ✨ Funcționalități Principale

- 🎭 **Gestionare Costume** - Evidență completă a tuturor costumelor populare
- 📦 **Împrumuturi** - Sistem de împrumut/returnare cu tracking complet
- 👥 **Multi-utilizator** - Conturi separate pentru administratori și membri
- 📊 **Istoric Complet** - Audit trail pentru toate operațiunile
- 📱 **Responsive** - Funcționează pe desktop, tabletă și telefon
- 🔍 **Căutare Avansată** - Filtrare și căutare rapidă
- 📷 **Scanare Coduri** - Suport pentru scanere de coduri de bare
- 🌓 **Teme Multiple** - Mod luminos și întunecat
- 🔐 **Securitate** - Autentificare sigură și protecție date

### 🏛️ Tipuri de Costume Suportate

Aplicația suportă costume populare din următoarele regiuni:
- 🎭 **Banat:** Reșița, Luncani, Almaj, Banat Nou/Vechi
- 🎭 **Oltenia**
- 🎭 **Muntenia**
- 🎭 **Dobrogea**
- 🎭 **Moldova**
- 🎭 **Transilvania:** Năsăud, Bihor

Fiecare costum poate fi:
- **Complet** (costum întreg)
- **Albituri** (piese albe)
- **Accesorii** (brâie, bete, etc.)

---

## 👥 Roluri de Utilizator

### 🔑 Administrator
**Acces complet** la toate funcționalitățile:
- Împrumută și primește costume
- Gestionează inventarul (CRUD articole)
- Gestionează utilizatorii
- Transferă costume între persoane
- Vizualizează toate împrumuturile
- Acces la istorice complete

### 👤 Utilizator (Membru)
**Acces limitat** la funcționalități de vizualizare:
- Vizualizează propriile costume împrumutate
- Consultă istoric personal
- Explorează magazia (read-only)
- Modifică propriile date personale
- Schimbă parola

---

## 🚀 Începe Acum

**Pentru Administratori:**
1. 📖 Citește [Manualul pentru Administratori](MANUAL_ADMINISTRATOR.md)
2. 🔐 Autentifică-te în aplicație cu contul de administrator
3. 🎯 Explorează fiecare secțiune din meniu
4. 📚 Revino la manual când ai nevoie de ajutor

**Pentru Membri:**
1. 📖 Citește [Manualul pentru Membri](MANUAL_UTILIZATOR.md)
2. 🔐 Primește datele de acces de la administrator
3. 👕 Conectează-te și explorează "Costumele Mele"
4. 📚 Consultă secțiunea FAQ pentru întrebări

---

## 📞 Suport și Ajutor

### ❓ Ai Întrebări?

Fiecare manual conține o secțiune **"Întrebări Frecvente"** cu răspunsuri la cele mai comune probleme.

- [FAQ Administratori](MANUAL_ADMINISTRATOR.md#15-probleme-frecvente-și-soluții)
- [FAQ Utilizatori](MANUAL_UTILIZATOR.md#11-întrebări-frecvente)

### 🐛 Probleme Tehnice?

Pentru probleme tehnice sau bug-uri în aplicație:
1. Verifică dacă problema este descrisă în secțiunea FAQ
2. Contactează administratorul principal al magaziei
3. Dacă este o problemă gravă, administratorul va contacta echipa tehnică

### 💡 Sugestii de Îmbunătățire?

Feedbackul tău este important! 
- Vorbește cu administratorul despre idei noi
- Sugestiile tale pot îmbunătăți aplicația pentru toată lumea

---

## 📋 Lista de Verificare

### ✅ Pentru Administratori (Prima Configurare)

- [ ] Am citit Manualul pentru Administratori complet
- [ ] M-am autentificat cu succes în aplicație
- [ ] Am explorat toate secțiunile din meniu
- [ ] Am învățat cum să împrumut costume
- [ ] Am învățat cum să primesc costume înapoi (predare)
- [ ] Știu cum să adaug utilizatori noi
- [ ] Știu cum să adaug articole noi în inventar
- [ ] Am testat funcția de căutare și filtrare
- [ ] Am învățat cum să transfer costume între persoane
- [ ] Știu cum să accesez secțiunea FAQ pentru probleme

### ✅ Pentru Utilizatori (Prima Conectare)

- [ ] Am citit Manualul pentru Membri complet
- [ ] Am primit username-ul și parola de la administrator
- [ ] M-am autentificat cu succes
- [ ] Mi-am schimbat parola inițială
- [ ] Mi-am actualizat datele personale (telefon, email)
- [ ] Am verificat secțiunea "Costumele Mele"
- [ ] Am explorat magazia de costume
- [ ] Am învățat cum să caut și filtrez costume
- [ ] Știu cum să mă deconectez corect
- [ ] Știu pe cine să contactez pentru probleme

---

## 📊 Statistici Documentație

| Manual | Secțiuni | Subsecțiuni | Placeholder-uri imagini | Nivel detaliu |
|--------|----------|-------------|------------------------|---------------|
| **Administrator** | 15 | 40+ | ~67 | ⭐⭐⭐⭐⭐ Foarte detaliat |
| **Utilizator** | 12 | 25+ | ~27 | ⭐⭐⭐⭐ Detaliat |

**Total pagini (ambele manuale):** ~90+ pagini cu ilustrații  
**Timp total de citire:** ~65 minute (citire completă)

---

## 🔄 Actualizări Documentație

**Versiune curentă:** 1.0  
**Data ultimei actualizări:** Februarie 2026

### Versiuni Viitoare

Pe măsură ce aplicația evoluează, aceste manuale vor fi actualizate pentru a reflecta noile funcționalități.

**Verifică periodic** pentru actualizări!

---

## 🎭 Mult Succes!

Sperăm că aceste manuale te vor ajuta să folosești eficient aplicația **Magazie Smart**!

Pentru Ansamblul "Doina Timișului" și costumele noastre populare! 🇷🇴

---

*© 2026 Magazie Smart - Sistem de Gestionare Costume Populare*
