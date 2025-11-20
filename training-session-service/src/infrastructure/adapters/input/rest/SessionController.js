/**
 * ADAPTADOR PRIMARIO (Entrada): REST API Controller
 * Expone endpoints HTTP para el microservicio
 * Implementa API REST JSON según requerimiento
 */

class SessionController {
  constructor(dependencies) {
    this.createSessionUseCase = dependencies.createSessionUseCase;
    this.registerAttemptUseCase = dependencies.registerAttemptUseCase;
    this.finishSessionUseCase = dependencies.finishSessionUseCase;
    this.getProgressUseCase = dependencies.getProgressUseCase;
  }

  /**
   * POST /api/sessions
   * Crear nueva sesión de entrenamiento
   */
  async createSession(req, res) {
    try {
      const CreateSessionDTO = require('../../../../application/dtos/CreateSessionDTO');
      const inputDTO = CreateSessionDTO.fromRequest(req.body);

      const result = await this.createSessionUseCase.execute(inputDTO);

      return res.status(201).json(result.toJSON());
    } catch (error) {
      console.error('[SessionController.createSession] Error:', error);
      return res.status(400).json({
        success: false,
        error: error.message,
        timestamp: new Date().toISOString()
        });
    }
}
/**
 * 

POST /api/sessions/:sessionId/attempts
Registrar intento de gesto técnico
RN01, RN04, RN05: Validación, retroalimentación ≤2s, control de sesiones
*/
async registerAttempt(req, res) {
try {
const RegisterAttemptDTO = require('../../../../application/dtos/RegisterAttemptDTO');
const inputDTO = RegisterAttemptDTO.fromRequest({
...req.body,
sessionId: req.params.sessionId
});
const result = await this.registerAttemptUseCase.execute(inputDTO);
// Si no está permitido por RN05, retornar 429 (Too Many Requests)
if (!result.success) {
return res.status(429).json(result.toJSON());
}
return res.status(201).json(result.toJSON());
} catch (error) {
console.error('[SessionController.registerAttempt] Error:', error);
return res.status(400).json({
success: false,
error: error.message,
timestamp: new Date().toISOString()
});
}
}

/**

PUT /api/sessions/:sessionId/finish
Finalizar sesión de entrenamiento
*/
async finishSession(req, res) {
try {
const FinishSessionDTO = require('../../../../application/dtos/FinishSessionDTO');
const inputDTO = new FinishSessionDTO({
sessionId: parseInt(req.params.sessionId),
userId: req.user.id, // Del middleware de autenticación
notes: req.body.notes
});
const result = await this.finishSessionUseCase.execute(inputDTO);
return res.status(200).json(result.toJSON());
} catch (error) {
console.error('[SessionController.finishSession] Error:', error);
if (error.message.includes('permisos')) {
return res.status(403).json({
success: false,
error: error.message
});
}
return res.status(400).json({
success: false,
error: error.message
});
}
}

/**

GET /api/sessions/:sessionId
Obtener detalle de sesión
*/
async getSessionDetails(req, res) {
try {
const sessionId = parseInt(req.params.sessionId);
const session = await this.createSessionUseCase.sessionRepository.findById(sessionId);
if (!session) {
return res.status(404).json({
success: false,
error: 'Sesión no encontrada'
});
}
// Verificar permisos
if (session.userId !== req.user.id && req.user.role !== 'coach') {
return res.status(403).json({
success: false,
error: 'No tienes permisos para ver esta sesión'
});
}
return res.status(200).json({
success: true,
data: {
id: session.id,
userId: session.userId,
status: session.status,
startedAt: session.startedAt,
endedAt: session.endedAt,
duration: session.duration,
location: session.location,
attemptsCount: session.attempts.length,
successRate: session.getSuccessRate().toFixed(2),
attempts: session.attempts.map(a => a.toJSON())
}
});
} catch (error) {
console.error('[SessionController.getSessionDetails] Error:', error);
return res.status(500).json({
success: false,
error: 'Error interno del servidor'
});
}
}

/**

GET /api/users/:userId/progress
Obtener progreso del usuario
RF06, RN06: Seguimiento de progreso, últimas 5 sesiones
*/
async getUserProgress(req, res) {
try {
const GetProgressDTO = require('../../../../application/dtos/GetProgressDTO');
const userId = parseInt(req.params.userId);
// Verificar permisos: solo el usuario o su entrenador
if (req.user.id !== userId && req.user.role !== 'coach') {
return res.status(403).json({
success: false,
error: 'No tienes permisos para ver este progreso'
});
}
const inputDTO = new GetProgressDTO({ userId });
const result = await this.getProgressUseCase.execute(inputDTO);
return res.status(200).json({
success: true,
data: result
});
} catch (error) {
console.error('[SessionController.getUserProgress] Error:', error);
return res.status(500).json({
success: false,
error: error.message
});
}
}

/**

GET /api/users/:userId/sessions
Listar sesiones del usuario con paginación
*/
async listUserSessions(req, res) {
try {
const userId = parseInt(req.params.userId);
const limit = parseInt(req.query.limit) || 10;
const offset = parseInt(req.query.offset) || 0;
// Verificar permisos
if (req.user.id !== userId && req.user.role !== 'coach') {
return res.status(403).json({
success: false,
error: 'No tienes permisos'
});
}
const sessions = await this.createSessionUseCase.sessionRepository
.findRecentByUserId(userId, limit);
return res.status(200).json({
success: true,
data: {
sessions: sessions.map(s => ({
id: s.id,
startedAt: s.startedAt,
endedAt: s.endedAt,
duration: s.duration,
status: s.status,
attemptsCount: s.attempts.length,
successRate: s.getSuccessRate().toFixed(2)
})),
pagination: {
limit,
offset,
total: sessions.length
}
}
});
} catch (error) {
console.error('[SessionController.listUserSessions] Error:', error);
return res.status(500).json({
success: false,
error: error.message
});
}
}

/**
DELETE /api/sessions/:sessionId
Cancelar sesión activa
*/
async cancelSession(req, res) {
try {
const sessionId = parseInt(req.params.sessionId);
const session = await this.createSessionUseCase.sessionRepository.findById(sessionId);
if (!session) {
return res.status(404).json({
success: false,
error: 'Sesión no encontrada'
});
}
// Verificar permisos
if (session.userId !== req.user.id) {
return res.status(403).json({
success: false,
error: 'No tienes permisos para cancelar esta sesión'
});
}
if (!session.isActive) {
return res.status(400).json({
success: false,
error: 'La sesión ya fue finalizada'
});
}
// Cancelar sesión
session.cancel(req.body.reason || 'Cancelada por el usuario');
await this.createSessionUseCase.sessionRepository.save(session);
return res.status(200).json({
success: true,
message: 'Sesión cancelada exitosamente',
data: {
id: session.id,
status: session.status,
endedAt: session.endedAt
}
});
} catch (error) {
console.error('[SessionController.cancelSession] Error:', error);
return res.status(500).json({
success: false,
error: error.message
});
}
}
}

module.exports = SessionController;