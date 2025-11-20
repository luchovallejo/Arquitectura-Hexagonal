/**
 * ADAPTADOR DE SALIDA: Servicio de Validación con OpenCV/MediaPipe
 * Implementa IValidationService (Puerto de aplicación)
 */

const IValidationService = require('../../../../application/ports/IValidationService');

class OpenCVValidationService extends IValidationService {
  constructor(config) {
    super();
    this.apiUrl = config.openCVServiceUrl || 'http://localhost:5000';
    this.timeout = config.timeout || 2000; // RN04: ≤2 segundos
  }

  /**
   * Validar gesto técnico usando servicio externo Python
   * @param {Object} params - { gestureType, keypoints, metrics }
   * @returns {Promise<Object>} { precision, metrics, processingTime }
   */
  async validateGesture(params) {
    const startTime = Date.now();

    try {
      const response = await fetch(`${this.apiUrl}/api/validate-gesture`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          gesture_type: params.gestureType,
          keypoints: params.keypoints,
          metrics: params.metrics
        }),
        signal: AbortSignal.timeout(this.timeout)
      });

      if (!response.ok) {
        throw new Error(`Validation service error: ${response.statusText}`);
      }

      const result = await response.json();
      const processingTime = Date.now() - startTime;

      return {
        precision: result.precision || 0,
        metrics: {
          potencia: result.metrics?.power || 0,
          tecnica: result.metrics?.technique || 0,
          precision_direccion: result.metrics?.direction_accuracy || 0,
          velocidad: result.metrics?.velocity || 0,
          angulos: result.metrics?.angles || {},
          ...result.metrics
        },
        processingTime,
        timely: processingTime <= 2000 // RN04
      };

    } catch (error) {
      console.error('[OpenCVValidationService] Error:', error);
      
      // Fallback: retornar validación parcial
      return {
        precision: 0,
        metrics: {},
        processingTime: Date.now() - startTime,
        timely: false,
        error: error.message
      };
    }
  }
}

module.exports = OpenCVValidationService;