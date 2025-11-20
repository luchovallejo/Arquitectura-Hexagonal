/**
 * PUERTO DE SALIDA: Interface para tracking de progreso
 * Actualiza tabla user_progress
 */

class IProgressTracker {
  /**
   * Actualizar progreso después de un intento
   */
  async updateProgress(data) {
    throw new Error('Método updateProgress() debe ser implementado');
  }

  /**
   * Actualizar progreso global después de una sesión
   */
  async updateGlobalProgress(data) {
    throw new Error('Método updateGlobalProgress() debe ser implementado');
  }
}

module.exports = IProgressTracker;