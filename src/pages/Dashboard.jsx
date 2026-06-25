import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { sensorService, lecturaService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import './Dashboard.css';

export const Dashboard = () => {
    const [sensores, setSensores] = useState([]);
    const [lecturas, setLecturas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [copied, setCopied] = useState(false);
    const { logout, user } = useAuth();

    // api_key viene directamente del objeto user (snake_case según el backend)
    const apiKey = user?.api_key || user?.apiKey;

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [sensoresRes, lecturasRes] = await Promise.all([
                sensorService.getAll(),
                lecturaService.getLatest(),
            ]);
            setSensores(sensoresRes.data);
            setLecturas(lecturasRes.data);
        } catch (err) {
            setError('Error al cargar los datos');
        } finally {
            setLoading(false);
        }
    };

    const copyApiKey = () => {
        if (apiKey) {
            navigator.clipboard.writeText(apiKey);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    const getLatestLectura = (sensorId) => {
        return lecturas.find(l => l.sensorId === sensorId || l.sensor_id === sensorId);
    };

    if (loading) {
        return <div className="loading">Cargando...</div>;
    }

    return (
        <div className="dashboard">
            <header className="dashboard-header">
                <div>
                    <h1>Dashboard de Sensores</h1>
                    <p>Bienvenido, {user?.name || user?.email}</p>
                </div>
                <button className="btn btn-outline" onClick={logout}>
                    Cerrar Sesión
                </button>
            </header>

            {error && <div className="error-banner">{error}</div>}

            {/* Sección de API Key */}
            {apiKey && (
                <section className="api-key-section">
                    <div className="api-key-card">
                        <div className="api-key-header">
                            <span className="api-key-icon">🔑</span>
                            <h2>Tu API Key para el ESP32</h2>
                        </div>
                        <p className="api-key-description">
                            Copia esta clave y ponla en el código de tu ESP32 para que pueda enviar lecturas.
                        </p>
                        <div className="api-key-display">
                            <code>{apiKey}</code>
                            <button className="btn-copy" onClick={copyApiKey}>
                                {copied ? '✓ Copiado' : '📋 Copiar'}
                            </button>
                        </div>
                    </div>
                </section>
            )}

            <div className="stats-grid">
                <div className="stat-card">
                    <span className="stat-icon">📡</span>
                    <div className="stat-info">
                        <h3>{sensores.length}</h3>
                        <p>Sensores</p>
                    </div>
                </div>
                <div className="stat-card">
                    <span className="stat-icon">📊</span>
                    <div className="stat-info">
                        <h3>{lecturas.length}</h3>
                        <p>Lecturas Activas</p>
                    </div>
                </div>
            </div>

            <section className="sensores-section">
                <h2>Mis Sensores</h2>
                {sensores.length === 0 ? (
                    <div className="empty-state">
                        <p>No hay sensores registrados</p>
                        <p className="hint">Los sensores se registran desde el código del ESP32</p>
                    </div>
                ) : (
                    <div className="sensores-grid">
                        {sensores.map((sensor) => {
                            const lectura = getLatestLectura(sensor.id);
                            return (
                                <Link key={sensor.id} to={`/sensor/${sensor.id}`} className="sensor-card">
                                    <div className="sensor-header">
                                        <span className="sensor-category">{sensor.categoria}</span>
                                        <span className="sensor-id">#{sensor.id}</span>
                                    </div>
                                    <h3>{sensor.name}</h3>
                                    <div className="sensor-value">
                                        {lectura ? (
                                            <>
                                                <span className="value">{lectura.valor}</span>
                                                <span className="time">
                                                    {new Date(lectura.created_at || lectura.createdAt).toLocaleString('es-MX')}
                                                </span>
                                            </>
                                        ) : (
                                            <span className="no-data">Sin lecturas</span>
                                        )}
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                )}
            </section>
        </div>
    );
};

export default Dashboard;