/**
 * Rutas del microservicio Training Session
 * API REST JSON
 */

const express = require('express');
const authMiddleware = require('./middleware/authMiddleware');
const validationMiddleware = require('./middleware/validationMiddleware');

function createRoutes(sessionController) {
  const router = express.Router();

  // Middleware global: autenticación JWT
  router.use(authMiddleware.authenticate);

  /**
   * POST /api/sessions
   * Crear nueva sesión
   */
  router.post(
    '/sessions',
    validationMiddleware.validateCreateSession,
    (req, res) => sessionController.createSession(req, res)
  );

  /**
   * GET /api/sessions/:sessionId
   * Obtener detalle de sesión
   */
  router.get(
    '/sessions/:sessionId',
    validationMiddleware.validateSessionId,
    (req, res) => sessionController.getSessionDetails(req, res)
  );

  /**
   * PUT /api/sessions/:sessionId/finish
   * Finalizar sesión
   */
  router.put(
    '/sessions/:sessionId/finish',
    validationMiddleware.validateSessionId,
    (req, res) => sessionController.finishSession(req, res)
  );

  /**
   * DELETE /api/sessions/:sessionId
   * Cancelar sesión
   */
  router.delete(
    '/sessions/:sessionId',
    validationMiddleware.validateSessionId,
    (req, res) => sessionController.cancelSession(req, res)
  );

  /**
   * POST /api/sessions/:sessionId/attempts
   * Registrar intento de gesto
   * RN01, RN04, RN05
   */
  router.post(
    '/sessions/:sessionId/attempts',
    validationMiddleware.validateRegisterAttempt,
    (req, res) => sessionController.registerAttempt(req, res)
  );

  /**
   * GET /api/users/:userId/progress
   * Obtener progreso del usuario
   * RF06, RN06
   */
  router.get(
    '/users/:userId/progress',
    validationMiddleware.validateUserId,
    (req, res) => sessionController.getUserProgress(req, res)
  );

  /**
   * GET /api/users/:userId/sessions
   * Listar sesiones del usuario
   */
  router.get(
    '/users/:userId/sessions',
    validationMiddleware.validateUserId,
    (req, res) => sessionController.listUserSessions(req, res)
  );

  // Health check
  router.get('/health', (req, res) => {
    res.status(200).json({
      status: 'healthy',
      service: 'training-session-service',
      timestamp: new Date().toISOString()
    });
  });

  return router;
}

module.exports = createRoutes;