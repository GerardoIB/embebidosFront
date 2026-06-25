import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { sensorService, lecturaService } from '../services/api';
import './SensorDetail.css';

export const SensorDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [sensor, setSensor] = useState(null);
    const [lecturas, setLecturas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [editing, setEditing] = useState(false);
    const [editData, setEditData] = useState({ name: '', categoria: '' });

    useEffect(() => {
        fetchData();
    }, [id]);

    const fetchData = async () => {
        try {
            const [sensorRes, lecturasRes] = await Promise.all([
                sensorService.getById(id),
                lecturaService.getBySensorId(id),
            ]);
            setSensor(sensorRes.data);
            setLecturas(lecturasRes.data);
            setEditData({ name: sensorRes.data.name, categoria: sensorRes.data.categoria });
        } catch (err) {
            setError('Error al cargar los datos');
        } finally {
            setLoading(false);
        }
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            await sensorService.update(id, editData);
            setSensor({ ...sensor, ...editData });
            setEditing(false);
        } catch (err) {
            alert(err.response?.data?.message || 'Error al actualizar');
        }
    };

    const handleDeleteLectura = async (lecturaId) => {
        if (!confirm('¿Estás seguro de eliminar esta lectura?')) return;
        try {
            await lecturaService.delete(lecturaId);
            setLecturas(lecturas.filter(l => l.id !== lecturaId));
        } catch (err) {
            alert(err.response?.data?.message || 'Error al eliminar');
        }
    };

    if (loading) {
        return <div className="loading">Cargando...</div>;
    }

    if (error || !sensor) {
        return (
            <div className="error-page">
                <p>{error || 'Sensor no encontrado'}</p>
                <Link to="/dashboard" className="btn btn-primary">Volver al Dashboard</Link>
            </div>
        );
    }

    return (
        <div className="sensor-detail">
            <header className="detail-header">
                <Link to="/dashboard" className="back-link">← Volver</Link>
                <div>
                    <h1>Detalles del Sensor</h1>
                    <p className="sensor-id">ID: #{sensor.id}</p>
                </div>
            </header>

            <div className="detail-content">
                <section className="sensor-info">
                    {editing ? (
                        <form className="edit-form" onSubmit={handleUpdate}>
                            <div className="form-group">
                                <label>Nombre</label>
                                <input
                                    type="text"
                                    value={editData.name}
                                    onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                                />
                            </div>
                            <div className="form-group">
                                <label>Categoría</label>
                                <input
                                    type="text"
                                    value={editData.categoria}
                                    onChange={(e) => setEditData({ ...editData, categoria: e.target.value })}
                                />
                            </div>
                            <div className="edit-actions">
                                <button type="button" className="btn btn-outline" onClick={() => setEditing(false)}>
                                    Cancelar
                                </button>
                                <button type="submit" className="btn btn-primary">
                                    Guardar
                                </button>
                            </div>
                        </form>
                    ) : (
                        <div className="info-card">
                            <span className="category-badge">{sensor.categoria}</span>
                            <h2>{sensor.name}</h2>
                            <button className="btn btn-outline" onClick={() => setEditing(true)}>
                                ✏️ Editar
                            </button>
                        </div>
                    )}
                </section>

                <section className="lecturas-section">
                    <h2>Historial de Lecturas</h2>
                    {lecturas.length === 0 ? (
                        <div className="empty-lecturas">
                            <p>No hay lecturas registradas</p>
                            <p className="hint">Las lecturas son enviadas desde el ESP32</p>
                        </div>
                    ) : (
                        <div className="lecturas-table-wrapper">
                            <table className="lecturas-table">
                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>Valor</th>
                                        <th>Fecha</th>
                                        <th>Acciones</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {lecturas.map((lectura) => (
                                        <tr key={lectura.id}>
                                            <td>#{lectura.id}</td>
                                            <td className="valor-cell">{lectura.valor}</td>
                                            <td>
                                                {new Date(lectura.created_at || lectura.createdAt).toLocaleString('es-MX')}
                                            </td>
                                            <td>
                                                <button
                                                    className="btn-icon btn-delete"
                                                    onClick={() => handleDeleteLectura(lectura.id)}
                                                    title="Eliminar"
                                                >
                                                    🗑️
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            </div>
        </div>
    );
};

export default SensorDetail;