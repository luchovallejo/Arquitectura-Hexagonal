/**
 * ADAPTADOR DE SALIDA: Notificaciones en tiempo real via WebSocket
 * Implementa INotificationService
 * RN04: Retroalimentación ≤2 segundos
 */

const INotificationService = require('../../../../application/ports/INotificationService');

class WebSocketNotifier extends INotificationService {
  constructor(io) {
    super();
    this.io = io; // Socket.IO instance
  }

  async notifySessionStarted(data) {
    this.io.to(`user_${data.userId}`).emit('session:started', {
      sessionId: data.sessionId,
      timestamp: data.timestamp,
      message: 'Sesión de entrenamiento iniciada'
    });
  }

  async notifySessionFinished(data) {
    this.io.to(`user_${data.userId}`).emit('session:finished', {
      sessionId: data.sessionId,
      duration: data.duration,
      successRate: data.successRate,
      totalAttempts: data.totalAttempts,
      validAttempts: data.validAttempts,
      effectiveness: data.effectiveness,
      unlockedAdvanced: data.unlockedAdvanced,
      message: 'Sesión finalizada exitosamente'
    });
  }

  async sendFeedback(data) {
    // RN04: Enviar retroalimentación inmediata
    this.io.to(`user_${data.userId}`).emit('attempt:feedback', {
      sessionId: data.sessionId,
      attemptId: data.attemptId,
      result: data.result,
      precision: data.precision,
      isValid: data.isValid,
      improvementAreas: data.improvementAreas,
      processingTimeMs: data.processingTimeMs,
      timely: data.timely,
      timestamp: new Date().toISOString()
    });
  }

  async sendBreakAlert(data) {
    // RN05: Alerta de descanso tras 3 intentos consecutivos
    this.io.to(`user_${data.userId}`).emit('session:break_required', {
      message: data.message,
      type: 'warning',
      timestamp: new Date().toISOString()
    });
  }

  async sendAchievement(data) {
    this.io.to(`user_${data.userId}`).emit('achievement:unlocked', {
      type: data.type,
      message: data.message,
      timestamp: new Date().toISOString()
    });
  }
}

module.exports = WebSocketNotifier;