// frontend/src/context/AuthContext.tsx

import React, { createContext, useState, useEffect, useRef } from 'react';
import { setLogoutCallback } from '../axiosConfig';

/** Decode a JWT payload and return its `exp` field (in ms), or null if unreadable. */
function getTokenExpiry(token: string): number | null {
    try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        return typeof payload.exp === 'number' ? payload.exp * 1000 : null;
    } catch {
        return null;
    }
}

/** Returns true when the token is present but already past its expiry time. */
function isTokenExpired(token: string): boolean {
    const expiry = getTokenExpiry(token);
    return expiry !== null && Date.now() >= expiry;
}

interface AuthContextProps {
    authToken: string | null;
    userRole: string | null;
    setTokens: (data: { token: string; role: string }) => void;
    logout: () => void;
}

export const AuthContext = createContext<AuthContextProps>({
    authToken: null,
    userRole: null,
    setTokens: () => { },
    logout: () => { },
});

interface AuthProviderProps {
    children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
    const storedToken = localStorage.getItem('token');
    const storedRole  = localStorage.getItem('role');

    // Discard the token immediately if it is already expired
    const validToken = storedToken && !isTokenExpired(storedToken) ? storedToken : null;
    if (!validToken && storedToken) {
        localStorage.removeItem('token');
        localStorage.removeItem('role');
    }

    const [authToken, setAuthToken] = useState<string | null>(validToken);
    const [userRole,  setUserRole]  = useState<string | null>(validToken ? storedRole : null);
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('role');
        setAuthToken(null);
        setUserRole(null);
    };

    /** Schedule an automatic logout when the token reaches its expiry time. */
    const scheduleLogout = (token: string) => {
        if (timerRef.current) clearTimeout(timerRef.current);
        const expiry = getTokenExpiry(token);
        if (expiry === null) return;
        const delay = expiry - Date.now();
        if (delay <= 0) {
            logout();
            return;
        }
        timerRef.current = setTimeout(() => {
            logout();
        }, delay);
    };

    const setTokens = (data: { token: string; role: string }) => {
        localStorage.setItem('token', data.token);
        localStorage.setItem('role', data.role);
        setAuthToken(data.token);
        setUserRole(data.role);
        scheduleLogout(data.token);
    };

    useEffect(() => {
        // Register the logout callback so the axios interceptor can trigger it
        setLogoutCallback(logout);

        // Schedule proactive logout for any token already in memory on mount
        if (authToken) {
            scheduleLogout(authToken);
        }

        return () => {
            if (timerRef.current) clearTimeout(timerRef.current);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <AuthContext.Provider value={{ authToken, userRole, setTokens, logout }}>
            {children}
        </AuthContext.Provider>
    );
};
