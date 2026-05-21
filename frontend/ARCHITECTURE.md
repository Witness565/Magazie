# Architecture Diagram

## 🏗️ Application Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         USER INTERFACE                          │
│                     (React Components)                          │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                         PRESENTATION LAYER                       │
├─────────────────────────────────────────────────────────────────┤
│  Pages/              Components/         Context/               │
│  - AdminDashboard    - ImprumutaCostum  - AuthContext          │
│  - UserDashboard     - ListaImprumuturi - ToastContext         │
│                      - Login                                    │
│                      - PrivateRoute                             │
│                      - tables/                                  │
│                      - modals/                                  │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                         BUSINESS LOGIC LAYER                     │
├─────────────────────────────────────────────────────────────────┤
│  Custom Hooks/                                                  │
│  - useProfiles() - Fetch and manage user profiles              │
│  - useImprumuturi() - Fetch all loans (active and historical)  │
│  - useBarcodeScanner() - Handle barcode scanning logic         │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                         SERVICE LAYER                            │
├─────────────────────────────────────────────────────────────────┤
│  Services/                                                       │
│  - authService - Authentication API calls                       │
│  - profilService - Profile management API calls                 │
│  - imprumutService - Loan management API calls                  │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                         HTTP CLIENT                              │
├─────────────────────────────────────────────────────────────────┤
│  axiosConfig.ts - Configured Axios instance                     │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                         BACKEND API                              │
│                    (Express.js Server)                           │
└─────────────────────────────────────────────────────────────────┘

                    SUPPORTING MODULES
┌─────────────────────────────────────────────────────────────────┐
│  Utils/              Constants/          Types/                 │
│  - barcodeDecoder   - costumeTypes      - All TypeScript       │
│  - dateFormatter                          type definitions      │
└─────────────────────────────────────────────────────────────────┘
```

## 🔄 Data Flow Example: Creating a Loan

```
1. USER ACTION
   └─→ User clicks "Finalizeaza Imprumut" button
       └─→ ImprumutaCostum.tsx component

2. COMPONENT HANDLER
   └─→ handleConfirmaImprumut() called
       └─→ Calls imprumutService.createImprumut()

3. SERVICE LAYER
   └─→ imprumutService.createImprumut(authToken, data)
       └─→ Makes POST request via axios

4. HTTP CLIENT
   └─→ axios.post("/api/imprumut/imprumuta", data, headers)
       └─→ Sends request to backend

5. BACKEND API
   └─→ Processes request and returns response
       └─→ Success or error response

6. SERVICE LAYER
   └─→ Returns response data or throws error
       └─→ Back to component

7. COMPONENT
   └─→ Shows success toast and resets state
       OR
   └─→ Shows error toast

8. UI UPDATE
   └─→ User sees success/error message
   └─→ Modal closes and form resets
```

## 🎣 Custom Hooks Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                    useProfiles()                             │
├──────────────────────────────────────────────────────────────┤
│  State:                                                      │
│  - profiles: Profil[]                                        │
│  - loading: boolean                                          │
│  - error: string | null                                      │
│                                                              │
│  Actions:                                                    │
│  - fetchProfiles() - Calls profilService                     │
│  - refetch() - Re-fetches data                              │
│                                                              │
│  Side Effects:                                               │
│  - Fetches on mount                                          │
│  - Shows error toast on failure                             │
│                                                              │
│  Returns: { profiles, loading, error, refetch }             │
└──────────────────────────────────────────────────────────────┘
                            │
                            ↓
                   Used in Components
                            │
        ┌───────────────────┼───────────────────┐
        ↓                   ↓                   ↓
  ImprumutaCostum    AdminDashboard      ProfilTable
```

## 🧩 Component Composition

```
AdminDashboard
│
├─→ Drawer (Navigation)
│   ├─→ Menu Items
│   └─→ Logout Button
│
└─→ Main Content Area
    │
    ├─→ ImprumutaCostum Component
    │   ├─→ useProfiles() hook
    │   ├─→ useBarcodeScanner() hook
    │   ├─→ ProfilTable component
    │   ├─→ ScannedArticlesTable component
    │   └─→ ConfirmationModal component
    │
    ├─→ PredaCostum Component
    │   └─→ (To be implemented)
    │
    └─→ IstoricImprumuturi Component
        ├─→ useIstoricImprumuturi() hook
        └─→ Table with search and filter
```

## 🔐 Authentication Flow

```
1. LOGIN PAGE
   └─→ User enters credentials
       └─→ Login.tsx

2. AUTHENTICATION
   └─→ authService.login(username, password)
       └─→ POST /api/auth/login

3. TOKEN STORAGE
   └─→ AuthContext.setTokens(token, role)
       └─→ localStorage.setItem('token')
       └─→ localStorage.setItem('role')

4. NAVIGATION
   └─→ Role === "Admin" ? /admin : /dashboard
       └─→ PrivateRoute validates token

5. PROTECTED ROUTES
   └─→ PrivateRoute checks authToken
       └─→ Valid: Render component
       └─→ Invalid: Redirect to login

6. API REQUESTS
   └─→ All services use authToken in headers
       └─→ Authorization: Bearer ${authToken}
```

## 📊 State Management

```
┌─────────────────────────────────────────────────────────┐
│                    GLOBAL STATE                         │
│                  (React Context)                        │
├─────────────────────────────────────────────────────────┤
│  AuthContext                                            │
│  - authToken: string | null                             │
│  - userRole: string | null                              │
│  - setTokens(token, role)                               │
│  - logout()                                             │
│                                                         │
│  ToastContext                                           │
│  - showToast(message, severity)                         │
└─────────────────────────────────────────────────────────┘
                         │
                         ↓
┌─────────────────────────────────────────────────────────┐
│                   COMPONENT STATE                       │
│                 (Custom Hooks)                          │
├─────────────────────────────────────────────────────────┤
│  useProfiles()                                          │
│  - profiles, loading, error                             │
│                                                         │
│  useIstoricImprumuturi()                                │
│  - imprumuturi, loading, error                          │
│                                                         │
│  useBarcodeScanner()                                    │
│  - scannedArticles, removeArticle, clearArticles        │
└─────────────────────────────────────────────────────────┘
                         │
                         ↓
┌─────────────────────────────────────────────────────────┐
│                   LOCAL STATE                           │
│                 (useState)                              │
├─────────────────────────────────────────────────────────┤
│  Component-specific temporary state:                    │
│  - Form inputs                                          │
│  - Modal open/closed                                    │
│  - Search queries                                       │
│  - Selected items                                       │
└─────────────────────────────────────────────────────────┘
```

## 🎨 Component Hierarchy

```
App.tsx
│
├─→ AuthProvider
│   └─→ ToastProvider
│       └─→ Router
│           │
│           ├─→ Route "/" → Login
│           │
│           ├─→ Route "/admin" → PrivateRoute
│           │   └─→ AdminDashboard
│           │       ├─→ ImprumutaCostum
│           │       ├─→ PredaCostum
│           │       └─→ IstoricImprumuturi
│           │
│           └─→ Route "/dashboard" → PrivateRoute
│               └─→ UserDashboard
```

## 📦 Module Dependencies

```
Components
    ↓ depends on
Hooks + Services + Utils + Constants + Types
    ↓ depends on
axiosConfig + Context
    ↓ depends on
External Libraries (React, MUI, Axios)
```

---

**This architecture provides clear separation of concerns and maintainable code structure!** 🏗️
