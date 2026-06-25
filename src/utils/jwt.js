/**
 * Decodifica un token JWT sin validar la firma
 * Útil para debugging y ver el contenido del token
 */
export const decodeToken = (token) => {
    try {
        const parts = token.split('.');
        if (parts.length !== 3) {
            throw new Error('Token JWT inválido');
        }

        const payload = JSON.parse(atob(parts[1]));
        return {
            header: JSON.parse(atob(parts[0])),
            payload,
            signature: parts[2],
            // Información útil
            exp: payload.exp ? new Date(payload.exp * 1000) : null,
            iat: payload.iat ? new Date(payload.iat * 1000) : null,
            isExpired: payload.exp ? Date.now() >= payload.exp * 1000 : false,
        };
    } catch (error) {
        console.error('Error al decodificar token:', error);
        return null;
    }
};

/**
 * Obtiene el payload del token actual desde localStorage
 */
export const getCurrentTokenPayload = () => {
    const token = localStorage.getItem('token');
    if (!token) return null;
    return decodeToken(token);
};