import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Interceptor para agregar el token JWT
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Interceptor para manejar errores
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

// Auth API
export const authService = {
    login: (email, password) => api.post('/user/login', { email, password }),
    register: (name, email, password) => api.post('/user/register', { name, email, password }),
};

// Sensor API
export const sensorService = {
    getAll: () => api.get('/sensor'),
    getById: (id) => api.get(`/sensor/${id}`),
    create: (data) => api.post('/sensor/register', data),
    update: (id, data) => api.put(`/sensor/${id}`, data),
};

// Lectura API
export const lecturaService = {
    getAll: () => api.get('/lectura'),
    getById: (id) => api.get(`/lectura/${id}`),
    getBySensorId: (sensorId) => api.get(`/lectura/sensor/${sensorId}`),
    getLatest: () => api.get('/lectura/latest'),
    delete: (id) => api.delete(`/lectura/${id}`),
};

export default api;