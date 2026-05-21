# Development Guidelines

## 📋 Adding New Features

Follow this checklist when adding new features to maintain code quality and consistency.

### 1. Adding a New API Endpoint

- [ ] Create a new service file in `src/services/` or add to existing service
- [ ] Define request/response types in `src/types/index.ts`
- [ ] Export service from `src/services/index.ts`
- [ ] Add error handling with appropriate error messages
- [ ] Document the API function with JSDoc comments

**Example**:
```typescript
// src/services/newService.ts
export const newService = {
  getData: async (authToken: string): Promise<DataType[]> => {
    const response = await axios.get<DataType[]>("/api/endpoint", {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    return response.data;
  },
};
```

### 2. Adding a New Component

- [ ] Determine if component should be reusable (move to appropriate subfolder)
- [ ] Use TypeScript for all props with proper interface definitions
- [ ] Extract complex logic into custom hooks
- [ ] Keep components focused on rendering (< 150 lines)
- [ ] Add PropTypes or TypeScript interfaces for all props
- [ ] Export from index.ts if in a subfolder

**Component Structure**:
```typescript
// src/components/MyComponent.tsx
import React from "react";
import { ComponentProps } from "../types";

interface MyComponentProps {
  data: ComponentProps;
  onAction: () => void;
}

export const MyComponent: React.FC<MyComponentProps> = ({ data, onAction }) => {
  // Component logic
  return (/* JSX */);
};
```

### 3. Adding a Custom Hook

- [ ] Place in `src/hooks/` directory
- [ ] Export from `src/hooks/index.ts`
- [ ] Include loading and error states
- [ ] Use proper TypeScript typing
- [ ] Document with JSDoc comments
- [ ] Follow naming convention: `use[Name]`

**Hook Template**:
```typescript
// src/hooks/useMyData.ts
import { useState, useEffect } from "react";

export const useMyData = () => {
  const [data, setData] = useState<DataType[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Fetch data logic
  }, []);

  return { data, loading, error, refetch };
};
```

### 4. Adding Utility Functions

- [ ] Place in `src/utils/` directory
- [ ] Export from `src/utils/index.ts`
- [ ] Make functions pure (no side effects)
- [ ] Add TypeScript types for parameters and return values
- [ ] Document with JSDoc comments
- [ ] Consider unit tests

**Utility Template**:
```typescript
// src/utils/myUtil.ts
/**
 * Description of what the function does
 * @param param1 - Description
 * @returns Description
 */
export const myUtilFunction = (param1: string): string => {
  // Logic
  return result;
};
```

### 5. Adding Constants

- [ ] Place in `src/constants/` directory
- [ ] Use enums for related constants
- [ ] Export from `src/constants/index.ts`
- [ ] Use UPPER_CASE for constant names
- [ ] Group related constants together

**Constants Template**:
```typescript
// src/constants/myConstants.ts
export enum MyEnum {
  VALUE_1 = "value1",
  VALUE_2 = "value2",
}

export const MY_CONSTANT = "value";
```

### 6. Adding Types

- [ ] Add all new types to `src/types/index.ts`
- [ ] Use descriptive names
- [ ] Reuse existing types when possible
- [ ] Document complex types with comments

**Type Template**:
```typescript
// src/types/index.ts
export type MyType = {
  id: number;
  name: string;
  // ... other fields
}

export type MyRequest = {
  // Request payload
}

export type MyResponse = {
  // Response structure
}
```

## 🎨 Code Style Guidelines

### General Rules
- Use functional components with hooks
- Prefer `const` over `let`
- Use arrow functions for inline functions
- Keep functions small and focused (< 50 lines)
- Use meaningful variable names
- Add comments for complex logic

### TypeScript Rules
- Always define types for props and state
- Use interfaces for object shapes
- Use type aliases for unions/primitives
- Avoid `any` - use `unknown` if needed
- Enable strict mode

### React Rules
- One component per file
- Use named exports for components
- Extract complex JSX into sub-components
- Use custom hooks for stateful logic
- Memoize expensive calculations with `useMemo`
- Memoize callbacks with `useCallback` when needed

### Import Order
1. React and external libraries
2. Internal services, hooks, utils
3. Types
4. Components
5. Styles

```typescript
// Example
import React, { useState } from "react";
import { Button } from "@mui/material";

import { myService } from "../services";
import { useMyHook } from "../hooks";
import { MyType } from "../types";
import { MyComponent } from "../components";
```

## 🧪 Testing Guidelines

### Unit Tests
- Test utility functions
- Test custom hooks
- Test service layer functions
- Use Jest and React Testing Library

### Integration Tests
- Test user workflows
- Test component interactions
- Mock API calls

### E2E Tests (Future)
- Test critical user paths
- Use Cypress or Playwright

## 📦 Performance Best Practices

- [ ] Use React.memo for expensive components
- [ ] Use useMemo for expensive calculations
- [ ] Use useCallback for functions passed as props
- [ ] Lazy load routes and large components
- [ ] Optimize images and assets
- [ ] Use code splitting

## 🔒 Security Best Practices

- [ ] Always validate user input
- [ ] Sanitize data before rendering
- [ ] Use HTTPS for API calls
- [ ] Store sensitive data securely (tokens in httpOnly cookies)
- [ ] Implement proper authentication checks
- [ ] Don't expose sensitive info in error messages

## 📱 Accessibility Guidelines

- [ ] Use semantic HTML
- [ ] Add ARIA labels where needed
- [ ] Ensure keyboard navigation works
- [ ] Use proper color contrast
- [ ] Test with screen readers
- [ ] Add alt text to images

## 🚀 Before Committing

- [ ] Run `npm run build` successfully
- [ ] Check for TypeScript errors
- [ ] Check for ESLint warnings
- [ ] Format code (use Prettier if available)
- [ ] Test your changes locally
- [ ] Update documentation if needed
- [ ] Write meaningful commit messages

## 📝 Commit Message Format

```
<type>: <subject>

<body>

<footer>
```

**Types**:
- `feat`: New feature
- `fix`: Bug fix
- `refactor`: Code refactoring
- `style`: Code style changes
- `docs`: Documentation changes
- `test`: Test additions/changes
- `chore`: Build/config changes

**Example**:
```
feat: add user profile editing

- Add ProfileEdit component
- Create updateProfile service
- Add validation for email field

Closes #123
```

## 🎯 Quality Checklist

Before marking a task as complete:

- [ ] Code follows project structure
- [ ] TypeScript types are defined
- [ ] No console.errors or warnings
- [ ] Error handling is implemented
- [ ] Loading states are shown
- [ ] Component is responsive
- [ ] Code is documented
- [ ] No duplicate code
- [ ] Build succeeds
- [ ] Feature works as expected

---

**Following these guidelines ensures code quality and consistency across the project!** 🎉
