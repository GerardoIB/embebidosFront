import { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/api';

const AuthContext = createContext(null);

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

/**
 * Obtiene los datos completos del usuario desde /user/protected.
 * La respuesta tiene la forma: { user: { id, name, api_key }, iat, exp }
 * Devolvemos solo el objeto `user` anidado para simplificar el acceso.
 */
const fetchProtectedUser = async (token) => {
    const response = await fetch(`${API_URL}/user/protected`, {
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
    });

    if (!response.ok) {
        throw new Error('Token inválido o expirado');
    }

    const data = await response.json();
    // data = { user: { id, name, api_key }, iat, exp }
    return data.user ?? data;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Al montar, verificar si hay token guardado y cargar datos del usuario
    useEffect(() => {
        const initAuth = async () => {
            const token = localStorage.getItem('token');
            if (!token) {
                setLoading(false);
                return;
            }

            try {
                const userData = await fetchProtectedUser(token);
                setUser(userData);
                localStorage.setItem('user', JSON.stringify(userData));
            } catch {
                // Token inválido o expirado — limpiar sesión
                localStorage.removeItem('token');
                localStorage.removeItem('user');
            } finally {
                setLoading(false);
            }
        };

        initAuth();
    }, []);

    const login = async (email, password) => {
        // 1. Obtener el token
        const response = await authService.login(email, password);
        const { token } = response.data;
        localStorage.setItem('token', token);

        // 2. Con el token, cargar los datos completos del usuario (incluyendo api_key)
        try {
            const userData = await fetchProtectedUser(token);
            setUser(userData);
            localStorage.setItem('user', JSON.stringify(userData));
        } catch {
            // Si falla, usar datos mínimos para no bloquear el login
            const fallback = { email };
            setUser(fallback);
            localStorage.setItem('user', JSON.stringify(fallback));
        }

        return response.data;
    };

    const register = async (name, email, password) => {
        const response = await authService.register(name, email, password);
        // El registro devuelve el usuario con api_key
        const userData = response.data.user ?? response.data;
        if (userData) {
            localStorage.setItem('user', JSON.stringify(userData));
            setUser(userData);
        }
        return response.data;
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, register, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};