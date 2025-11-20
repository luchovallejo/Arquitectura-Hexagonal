/**
 * SERVICIO DE DOMINIO: Reglas de negocio complejas para sesiones
 * Según documento (pág. 100-101)
 */

class SessionRulesService {
  /**
   * RN05: Validar si usuario puede iniciar nueva sesión del mismo gesto
   * @param {Session[]} recentSessions - Últimas sesiones del usuario
   * @param {number} gestureId
   * @returns {{ canStart: boolean, reason: string|null }}
   */
  static canStartNewSession(recentSessions, gestureId) {
    // Contar sesiones consecutivas del mismo gesto en las últimas 3 sesiones
    const lastThreeSessions = recentSessions.slice(0, 3);
    const consecutiveCount = lastThreeSessions.filter(session => {
      const gestureAttempts = session.attempts.filter(a => a.gestureId === gestureId);
      return gestureAttempts.length > 0;
    }).length;

    if (consecutiveCount >= 3) {
      const lastSession = lastThreeSessions[0];
      const timeSinceLastSession = (new Date() - lastSession.endedAt) / 1000;
      
      if (timeSinceLastSession < 600) { // 10 minutos
        return {
          canStart: false,
          reason: `Requiere descanso de ${Math.ceil((600 - timeSinceLastSession) / 60)} minutos más tras 3 sesiones consecutivas (RN05)`
        };
      }
    }

    return { canStart: true, reason: null };
  }

  /**
   * Calcular efectividad global del usuario
   * RN02: Acceso a contenido avanzado requiere 70% efectividad
   * @param {Session[]} sessions
   * @returns {number} Porcentaje 0-100
   */
  static calculateOverallEffectiveness(sessions) {
    if (sessions.length === 0) return 0;

    const validAttempts = sessions.reduce((sum, session) => {
      return sum + session.attempts.filter(a => a.isValid).length;
    }, 0);

    const totalAttempts = sessions.reduce((sum, session) => {
      return sum + session.attempts.length;
    }, 0);

    if (totalAttempts === 0) return 0;

    return (validAttempts / totalAttempts) * 100;
  }

  /**
   * RN02: Verificar si usuario puede acceder a contenido avanzado
   * @param {Session[]} recentSessions - Últimas 5 sesiones
   * @returns {boolean}
   */
  static canAccessAdvancedContent(recentSessions) {
    const effectiveness = this.calculateOverallEffectiveness(recentSessions);
    return effectiveness >= 70.0;
  }

  /**
   * Detectar si sesión requiere alerta de descanso
   * @param {Session} session
   * @returns {{ needsBreak: boolean, message: string|null }}
   */
  static checkBreakRequired(session) {
    for (const [gestureId, count] of session._consecutiveAttemptsPerGesture) {
      if (count >= 3) {
        return {
          needsBreak: true,
          message: 'Se recomienda descanso de 10 minutos antes de continuar con este gesto'
        };
      }
    }
    return { needsBreak: false, message: null };
  }
}

module.exports = SessionRulesService;