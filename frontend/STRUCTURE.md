# Frontend Structure Documentation

## 📁 Project Structure

```
src/
├── components/           # React components
│   ├── modals/          # Modal components
│   │   ├── ConfirmationModal.tsx
│   │   └── index.ts
│   ├── tables/          # Reusable table components
│   │   ├── ProfilTable.tsx
│   │   ├── ScannedArticlesTable.tsx
│   │   └── index.ts
│   ├── ImprumutaCostum.tsx
│   ├── ListaImprumuturi.tsx
│   ├── Login.tsx
│   ├── PredaCostum.tsx
│   └── PrivateRoute.tsx
├── constants/           # Application constants
│   ├── costumeTypes.ts  # Costume type enums and mappings
│   └── index.ts
├── context/             # React Context providers
│   ├── AuthContext.tsx  # Authentication context
│   └── ToastContext.tsx # Toast notifications context
├── hooks/               # Custom React hooks
│   ├── useBarcodeScanner.ts  # Barcode scanner logic
│   ├── useImprumuturi.ts  # Fetch all loans (active and historical)
│   ├── useProfiles.ts   # Fetch user profiles
│   └── index.ts
├── pages/               # Page components
│   ├── AdminDashboard.tsx
│   └── UserDashboard.tsx
├── services/            # API service layer
│   ├── authService.ts   # Authentication API calls
│   ├── imprumutService.ts  # Loan API calls
│   ├── profilService.ts # Profile API calls
│   └── index.ts
├── types/               # TypeScript type definitions
│   └── index.ts
├── utils/               # Utility functions
│   ├── barcodeDecoder.ts  # Barcode decoding logic
│   ├── dateFormatter.ts   # Date formatting utilities
│   └── index.ts
├── App.tsx              # Main application component
├── axiosConfig.ts       # Axios configuration
└── index.tsx            # Application entry point
```

## 🎯 Key Improvements

### 1. **Separation of Concerns**
- **Components**: Pure UI components focused on rendering
- **Services**: API calls centralized in service layer
- **Hooks**: Business logic extracted into reusable hooks
- **Utils**: Helper functions isolated for reusability
- **Constants**: Hardcoded values moved to constants

### 2. **Custom Hooks**
- `useProfiles`: Fetches user profiles with loading and error states
- `useIstoricImprumuturi`: Fetches loan history with loading and error states
- `useBarcodeScanner`: Handles barcode scanner input logic

### 3. **Service Layer**
- `authService`: Login API calls
- `profilService`: Profile-related API calls
- `imprumutService`: Loan-related API calls

### 4. **Reusable Components**
- `ProfilTable`: Displays user profiles in a table
- `ScannedArticlesTable`: Displays scanned articles
- `ConfirmationModal`: Confirmation modal for loan creation

### 5. **Type Safety**
- All types centralized in `types/index.ts`
- Better TypeScript support across the application

### 6. **Utilities**
- `decodeBarcode`: Barcode decoding logic with proper type mapping
- `formatDate`: Date formatting functions for Romanian locale

### 7. **Constants**
- Costume types and gender mappings centralized
- Easy to extend with new costume types

## 🔧 Usage Examples

### Using Custom Hooks

```typescript
import { useProfiles, useIstoricImprumuturi, useBarcodeScanner } from '../hooks';

const MyComponent = () => {
  const { profiles, loading, error, refetch } = useProfiles();
  const { imprumuturi, loading, error } = useIstoricImprumuturi();
  const { scannedArticles, removeArticle, clearArticles } = useBarcodeScanner(true);
  
  // Use the data...
};
```

### Using Services

```typescript
import { authService, imprumutService } from '../services';

// Login
const response = await authService.login({ username, password });

// Create loan
await imprumutService.createImprumut(authToken, {
  profilId: 1,
  articole: [...],
});
```

### Using Utilities

```typescript
import { decodeBarcode, formatDate } from '../utils';

const article = decodeBarcode('1RES1200');
const formattedDate = formatDate('2024-01-01T10:00:00Z');
```

## 🚀 Benefits

1. **Maintainability**: Code is organized and easy to find
2. **Reusability**: Components, hooks, and utilities can be reused
3. **Testability**: Isolated functions are easier to test
4. **Scalability**: Easy to add new features following the same pattern
5. **Type Safety**: Strong TypeScript typing throughout
6. **Performance**: Better code splitting and lazy loading potential
7. **Developer Experience**: Clear structure makes onboarding easier

## 📝 Next Steps

1. Add unit tests for utilities and hooks
2. Add integration tests for components
3. Consider adding Storybook for component documentation
4. Add error boundaries for better error handling
5. Consider adding React Query for better data fetching and caching
6. Add loading skeletons for better UX
