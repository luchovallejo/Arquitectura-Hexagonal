/**
 * PUERTO DE SALIDA: Interface para validación de gestos
 * Abstracción sobre OpenCV/MediaPipe
 */

class IValidationService {
  /**
   * Validar gesto técnico
   * @param {Object} params - { gestureType, keypoints, metrics }
   * @returns {Promise<Object>} { precision, metrics, processingTime }
   */
  async validateGesture(params) {
    throw new Error('Método validateGesture() debe ser implementado');
  }
}

module.exports = IValidationService;