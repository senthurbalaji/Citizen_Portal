import axios from "axios";

// Helper to create instance with interceptor
const createApi = (port) => {
    const instance = axios.create({
        baseURL: `http://localhost:${port}`,
    });

    // Add a request interceptor
    instance.interceptors.request.use(
        (config) => {
            const token = localStorage.getItem('token');
            if (token && token !== 'null' && token !== 'undefined') {
                config.headers.Authorization = `Bearer ${token}`;
            }
            return config;
        },
        (error) => {
            return Promise.reject(error);
        }
    );

    return instance;
};

// Export specific instances for each microservice
export const authApi = createApi(8081);       // Auth Service
export const utilityApi = createApi(8082);    // Utility Service (Bookings)
export const alertApi = createApi(8083);      // Alert Service
export const complaintApi = createApi(8084);  // Complaint Service
export const paymentApi = createApi(8085);    // Payment Service

// Default export (optional, mapped to auth for backward compat if needed)
export default authApi;

