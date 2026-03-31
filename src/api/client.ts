import axios from 'axios';
import * as SecureStore from 'expo-secure-store';
import { Config } from '../constants/config';

export const apiClient = axios.create({
    baseURL: Config.API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    // Ensure Axios sends cookies if applicable, though we will inject manually
    withCredentials: true,
});

// Request Interceptor: Attach JWT Token from SecureStore as a Cookie
apiClient.interceptors.request.use(
    async (config) => {
        try {
            const token = await SecureStore.getItemAsync('userToken');
            if (token) {
                // The backend expects the token in the Cookie header natively.
                config.headers.Cookie = `token=${token}`;
            }
        } catch (error) {
            console.error('Error fetching token from SecureStore', error);
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Response Interceptor: Handle 401 Unauthorized globally
apiClient.interceptors.response.use(
    (response) => response,
    async (error) => {
        if (error.response && error.response.status === 401) {
            console.log('Unauthorized request. Logging out...');
            // Lazy import to avoid require cycle with authStore
            const { useAuthStore } = require('../store/authStore');
            await useAuthStore.getState().logout();
        }
        return Promise.reject(error);
    }
);
