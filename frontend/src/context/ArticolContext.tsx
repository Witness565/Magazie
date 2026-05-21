// frontend/src/context/ArticolContext.tsx

import React, { createContext, useState, useEffect, useContext } from 'react';
import { AuthContext } from './AuthContext';
import { articolService } from '../services';

interface ArticolContextProps {
    denumireArticole: string[];
    loading: boolean;
    refetchDenumireArticole: () => Promise<void>;
}

export const ArticolContext = createContext<ArticolContextProps>({
    denumireArticole: [],
    loading: false,
    refetchDenumireArticole: async () => {},
});

interface ArticolProviderProps {
    children: React.ReactNode;
}

export const ArticolProvider: React.FC<ArticolProviderProps> = ({ children }) => {
    const { authToken } = useContext(AuthContext);
    const [denumireArticole, setDenumireArticole] = useState<string[]>([]);
    const [loading, setLoading] = useState<boolean>(false);

    const fetchDenumireArticole = async () => {
        if (!authToken) {
            setDenumireArticole([]);
            return;
        }
        
        setLoading(true);
        try {
            const names = await articolService.getDistinctNume(authToken);
            setDenumireArticole(names);
        } catch (error) {
            console.error('Error fetching distinct nume:', error);
            setDenumireArticole([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDenumireArticole();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [authToken]);

    return (
        <ArticolContext.Provider value={{ denumireArticole, loading, refetchDenumireArticole: fetchDenumireArticole }}>
            {children}
        </ArticolContext.Provider>
    );
};
