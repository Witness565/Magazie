// frontend/src/context/AppProvider.tsx

import React from 'react';
import { AuthProvider } from './AuthContext';
import { ToastProvider } from './ToastContext';
import { ArticolProvider } from './ArticolContext';
import { ThemeProvider } from './ThemeContext';

interface AppProviderProps {
    children: React.ReactNode;
}

export const AppProvider: React.FC<AppProviderProps> = ({ children }) => {
    return (
        <ThemeProvider>
            <AuthProvider>
                <ToastProvider>
                    <ArticolProvider>
                        {children}
                    </ArticolProvider>
                </ToastProvider>
            </AuthProvider>
        </ThemeProvider>
    );
};
