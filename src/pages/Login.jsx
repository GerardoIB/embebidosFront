import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { decodeToken, getCurrentTokenPayload } from '../utils/jwt';
import './Auth.css';

export const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [showDebug, setShowDebug] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        // Mostrar debug del token si existe
        const payload = getCurrentTokenPayload();
        if (payload) {
            console.log('Token actual:', payload);
        }
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const data = await login(email, password);

            // Debug: mostrar token decodificado
            if (data.token) {
                const decoded = decodeToken(data.token);
                console.log('Token decodificado:', decoded);
            }

            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Error al iniciar sesión');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                <h1>Iniciar Sesión</h1>
                <form onSubmit={handleSubmit}>
                    {error && <div className="error-message">{error}</div>}

                    <div className="form-group">
                        <label htmlFor="email">Email</label>
                        <input
                            type="email"
                            id="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            placeholder="correo@ejemplo.com"
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="password">Contraseña</label>
                        <input
                            type="password"
                            id="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            placeholder="••••••••"
                        />
                    </div>

                    <button type="submit" className="auth-btn" disabled={loading}>
                        {loading ? 'Cargando...' : 'Iniciar Sesión'}
                    </button>
                </form>

                <p className="auth-switch">
                    ¿No tienes cuenta? <a href="/register">Regístrate</a>
                </p>

                {/* Botón debug (solo para desarrollo) */}
                {import.meta.env.DEV && (
                    <button
                        type="button"
                        className="debug-btn"
                        onClick={() => setShowDebug(!showDebug)}
                    >
                        {showDebug ? 'Ocultar Debug' : 'Mostrar Debug Token'}
                    </button>
                )}

                {showDebug && (
                    <div className="debug-panel">
                        <h4>Token decodificado:</h4>
                        <pre>{JSON.stringify(getCurrentTokenPayload(), null, 2)}</pre>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Login;