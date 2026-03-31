// Read from the .env file located at the root of the project
export const Config = {
    API_URL: process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000/api',
};
