/**
 * Middleware de Validación de Requests
 */

class ValidationMiddleware {
  static validateCreateSession(req, res, next) {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({
        success: false,
        error: 'userId es requerido'
      });
    }

    if (typeof userId !== 'number' && isNaN(parseInt(userId))) {
      return res.status(400).json({
        success: false,
        error: 'userId debe ser un número'
      });
    }

    next();
  }

  static validateRegisterAttempt(req, res, next) {
    const { gestureId, keypoints } = req.body;

    if (!gestureId) {
      return res.status(400).json({
        success: false,
        error: 'gestureId es requerido'
      });
    }

    if (!keypoints || !Array.isArray(keypoints) || keypoints.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'keypoints debe ser un array no vacío'
      });
    }

    next();
  }

  static validateSessionId(req, res, next) {
    const sessionId = parseInt(req.params.sessionId);

    if (isNaN(sessionId) || sessionId <= 0) {
      return res.status(400).json({
        success: false,
        error: 'sessionId inválido'
      });
    }

    next();
  }

  static validateUserId(req, res, next) {
    const userId = parseInt(req.params.userId);

    if (isNaN(userId) || userId <= 0) {
      return res.status(400).json({
        success: false,
        error: 'userId inválido'
      });
    }

    next();
  }
}

module.exports = ValidationMiddleware;