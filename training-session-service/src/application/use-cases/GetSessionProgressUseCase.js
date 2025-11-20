/**
 * CASO DE USO: Consultar Progreso de Sesión
 * RF06: Seguimiento del progreso (pág. 6)
 * RN06: Mostrar últimas 5 sesiones (pág. 35)
 */

const GetProgressDTO = require('../dtos/GetProgressDTO');
const ProgressResponseDTO = require('../dtos/ProgressResponseDTO');
const SessionRulesService = require('../../domain/services/SessionRulesService');

class GetSessionProgressUseCase {
  constructor(dependencies) {
    this.sessionRepository = dependencies.sessionRepository;
    this.userRepository = dependencies.userRepository;
  }

  async execute(inputDTO) {
    try {
      // 1. Validar usuario
      const user = await this.userRepository.findById(inputDTO.userId);
      if (!user) {
        throw new Error(`Usuario ${inputDTO.userId} no encontrado`);
      }

      // 2. RN06: Obtener últimas 5 sesiones
      const recentSessions = await this.sessionRepository.findRecentByUserId(
        inputDTO.userId,
        5
      );

      // 3. Calcular estadísticas globales
      const totalSessions = recentSessions.length;
      const totalAttempts = recentSessions.reduce(
        (sum, s) => sum + s.attempts.length, 0
      );
      const validAttempts = recentSessions.reduce(
        (sum, s) => sum + s.attempts.filter(a => a.isValid).length, 0
      );

      const overallSuccessRate = totalAttempts > 0 
        ? (validAttempts / totalAttempts) * 100 
        : 0;

      // 4. RN02: Calcular efectividad y acceso a contenido avanzado
      const effectiveness = SessionRulesService.calculateOverallEffectiveness(
        recentSessions
      );

      const canAccessAdvanced = SessionRulesService.canAccessAdvancedContent(
        recentSessions
      );

      // 5. Estadísticas por gesto
      const gestureStats = this._calculateGestureStatistics(recentSessions);

      // 6. Tendencias de mejora
      const trends = this._calculateTrends(recentSessions);

      // 7. Construir respuesta
      return new ProgressResponseDTO({
        userId: inputDTO.userId,
        userName: `${user.firstName} ${user.lastName}`,
        period: {
          sessionsCount: totalSessions,
          from: recentSessions[recentSessions.length - 1]?.startedAt,
          to: recentSessions[0]?.startedAt
        },
        global: {
          totalAttempts,
          validAttempts,
          successRate: overallSuccessRate.toFixed(2),
          effectiveness: effectiveness.toFixed(2),
          canAccessAdvanced
        },
        byGesture: gestureStats,
        trends,
        recentSessions: recentSessions.map(s => ({
          id: s.id,
          startedAt: s.startedAt,
          duration: s.duration,
          attemptsCount: s.attempts.length,
          successRate: s.getSuccessRate().toFixed(2)
        }))
      });

    } catch (error) {
      console.error('[GetSessionProgressUseCase] Error:', error);
      throw error;
    }
  }

  _calculateGestureStatistics(sessions) {
    const gestureMap = new Map();

    sessions.forEach(session => {
      session.attempts.forEach(attempt => {
        if (!gestureMap.has(attempt.gestureId)) {
          gestureMap.set(attempt.gestureId, {
            gestureId: attempt.gestureId,
            totalAttempts: 0,
            validAttempts: 0,
            avgPrecision: 0,
            precisions: []
          });
        }

        const stats = gestureMap.get(attempt.gestureId);
        stats.totalAttempts++;
        if (attempt.isValid) stats.validAttempts++;
        if (attempt.precision) {
          stats.precisions.push(attempt.precision.value);
        }
      });
    });

    // Calcular promedios
    const result = [];
    for (const [gestureId, stats] of gestureMap) {
      const avgPrecision = stats.precisions.length > 0
        ? stats.precisions.reduce((a, b) => a + b, 0) / stats.precisions.length
        : 0;

      const successRate = stats.totalAttempts > 0
        ? (stats.validAttempts / stats.totalAttempts) * 100
        : 0;

      result.push({
        gestureId,
        totalAttempts: stats.totalAttempts,
        validAttempts: stats.validAttempts,
        successRate: successRate.toFixed(2),
        avgPrecision: avgPrecision.toFixed(2)
      });
    }

    return result;
  }

  _calculateTrends(sessions) {
    if (sessions.length < 2) {
      return { trend: 'insufficient_data' };
    }

    const sortedSessions = sessions.sort((a, b) => 
      a.startedAt - b.startedAt
    );

    const oldSuccessRate = sortedSessions
      .slice(0, Math.ceil(sessions.length / 2))
      .reduce((sum, s) => sum + s.getSuccessRate(), 0) / 
      Math.ceil(sessions.length / 2);

    const newSuccessRate = sortedSessions
      .slice(Math.ceil(sessions.length / 2))
      .reduce((sum, s) => sum + s.getSuccessRate(), 0) / 
      Math.floor(sessions.length / 2);

    const improvement = newSuccessRate - oldSuccessRate;

    return {
      trend: improvement > 5 ? 'improving' : improvement < -5 ? 'declining' : 'stable',
      improvement: improvement.toFixed(2),
      oldAverage: oldSuccessRate.toFixed(2),
      newAverage: newSuccessRate.toFixed(2)
    };
  }
}

module.exports = GetSessionProgressUseCase;