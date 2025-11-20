/**
 * PUERTO DE SALIDA: Interface para persistencia de sesiones
 * Arquitectura Hexagonal - El dominio define el contrato
 * La infraestructura lo implementa
 */

class ISessionRepository {
  /**
   * Guardar sesión nueva o actualizar existente
   * @param {Session} session - Entidad de dominio
   * @returns {Promise<Session>}
   */
  async save(session) {
    throw new Error('Método save() debe ser implementado');
  }

  /**
   * Obtener sesión por ID
   * @param {number} id
   * @returns {Promise<Session|null>}
   */
  async findById(id) {
    throw new Error('Método findById() debe ser implementado');
  }

  /**
   * Obtener sesiones activas de un usuario
   * @param {number} userId
   * @returns {Promise<Session[]>}
   */
  async findActiveByUserId(userId) {
    throw new Error('Método findActiveByUserId() debe ser implementado');
  }

  /**
   * RN06: Obtener últimas N sesiones de un usuario
   * @param {number} userId
   * @param {number} limit - Por defecto 5
   * @returns {Promise<Session[]>}
   */
  async findRecentByUserId(userId, limit = 5) {
    throw new Error('Método findRecentByUserId() debe ser implementado');
  }

  /**
   * Guardar intento de gesto
   * @param {GestureAttempt} attempt
   * @returns {Promise<GestureAttempt>}
   */
  async saveAttempt(attempt) {
    throw new Error('Método saveAttempt() debe ser implementado');
  }

  /**
   * Obtener intentos de una sesión
   * @param {number} sessionId
   * @returns {Promise<GestureAttempt[]>}
   */
  async findAttemptsBySessionId(sessionId) {
    throw new Error('Método findAttemptsBySessionId() debe ser implementado');
  }
}

module.exports = ISessionRepository;