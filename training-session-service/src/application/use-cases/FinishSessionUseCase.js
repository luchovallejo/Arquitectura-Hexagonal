/**
 * CASO DE USO: Finalizar Sesión de Entrenamiento
 * RN06: Almacenar mínimo últimas 5 sesiones (pág. 35)
 */

const FinishSessionDTO = require('../dtos/FinishSessionDTO');
const SessionResponseDTO = require('../dtos/SessionResponseDTO');
const SessionRulesService = require('../../domain/services/SessionRulesService');

class FinishSessionUseCase {
  constructor(dependencies) {
    this.sessionRepository = dependencies.sessionRepository;
    this.progressTracker = dependencies.progressTracker;
    this.notificationService = dependencies.notificationService;
  }

  async execute(inputDTO) {
    try {
      // 1. Obtener sesión
      const session = await this.sessionRepository.findById(inputDTO.sessionId);
      if (!session) {
        throw new Error(`Sesión ${inputDTO.sessionId} no encontrada`);
      }

      // 2. Validar propiedad de la sesión
      if (session.userId !== inputDTO.userId) {
        throw new Error('No tienes permisos para finalizar esta sesión');
      }

      if (!session.isActive) {
        throw new Error('La sesión ya fue finalizada');
      }

      // 3. Finalizar sesión (lógica de dominio)
      session.finish(inputDTO.notes);

      // 4. Calcular estadísticas finales
      const successRate = session.getSuccessRate();
      const totalAttempts = session.attempts.length;
      const validAttempts = session.attempts.filter(a => a.isValid).length;

      // 5. Persistir cambios
      await this.sessionRepository.save(session);

      // 6. RN02: Verificar progreso para contenido avanzado
      const recentSessions = await this.sessionRepository.findRecentByUserId(
        session.userId,
        5
      );

      const effectiveness = SessionRulesService.calculateOverallEffectiveness(
        recentSessions
      );

      const canAccessAdvanced = SessionRulesService.canAccessAdvancedContent(
        recentSessions
      );

      // 7. Actualizar progreso global
      await this.progressTracker.updateGlobalProgress({
        userId: session.userId,
        sessionId: session.id,
        successRate,
        totalAttempts,
        validAttempts,
        effectiveness
      });

      // 8. Notificar finalización
      await this.notificationService.notifySessionFinished({
        userId: session.userId,
        sessionId: session.id,
        duration: session.duration,
        successRate,
        totalAttempts,
        validAttempts,
        effectiveness,
        unlockedAdvanced: canAccessAdvanced
      });

      // 9. Si desbloqueó contenido avanzado, notificar
      if (canAccessAdvanced) {
        await this.notificationService.sendAchievement({
          userId: session.userId,
          type: 'ADVANCED_CONTENT_UNLOCKED',
          message: '¡Felicitaciones! Has desbloqueado contenido avanzado con 70% de efectividad'
        });
      }

      // 10. Construir respuesta
      return new SessionResponseDTO({
        id: session.id,
        userId: session.userId,
        status: session.status,
        startedAt: session.startedAt,
        endedAt: session.endedAt,
        duration: session.duration,
        totalAttempts,
        validAttempts,
        successRate: successRate.toFixed(2),
        effectiveness: effectiveness.toFixed(2),
        canAccessAdvanced,
        notes: session.notes,
        message: 'Sesión finalizada exitosamente'
      });

    } catch (error) {
      console.error('[FinishSessionUseCase] Error:', error);
      throw error;
    }
  }
}

module.exports = FinishSessionUseCase;