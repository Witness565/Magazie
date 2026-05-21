// frontend/src/axiosConfig.ts

import axios from 'axios';

const instance = axios.create({
    // Use localhost for development, empty string for production (API at root with /api prefix)
    baseURL: process.env.NODE_ENV === 'development' ? 'http://localhost:5000' : '',
});

console.log('NODE_ENV:', process.env.NODE_ENV);

// Callback registered by AuthProvider so the interceptor can trigger logout
let logoutCallback: (() => void) | null = null;

export const setLogoutCallback = (fn: () => void) => {
    logoutCallback = fn;
};

// Automatically log the user out on any 401 Unauthorized response
instance.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401 && logoutCallback) {
            logoutCallback();
        }
        return Promise.reject(error);
    }
);

export default instance;
