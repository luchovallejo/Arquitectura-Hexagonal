/**
 * Middleware de Autenticación JWT
 * Implementa US-001: Sistema de autenticación (pág. 14)
 */

const jwt = require('jsonwebtoken');

class AuthMiddleware {
  static authenticate(req, res, next) {
    try {
      // Extraer token del header Authorization
      const authHeader = req.headers.authorization;
      
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
          success: false,
          error: 'Token no proporcionado'
        });
      }

      const token = authHeader.substring(7); // Remover "Bearer "

      // Verificar token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Agregar usuario al request
      req.user = {
        id: decoded.userId,
        role: decoded.role,
        email: decoded.email
      };

      next();
    } catch (error) {
      if (error.name === 'TokenExpiredError') {
        return res.status(401).json({
          success: false,
          error: 'Token expirado'
        });
      }

      return res.status(401).json({
        success: false,
        error: 'Token inválido'
      });
    }
  }

  /**
   * Middleware para verificar rol
   */
  static requireRole(...allowedRoles) {
    return (req, res, next) => {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          error: 'No autenticado'
        });
      }

      if (!allowedRoles.includes(req.user.role)) {
        return res.status(403).json({
          success: false,
          error: 'No tienes permisos para esta operación'
        });
      }

      next();
    };
  }
}

module.exports = AuthMiddleware;