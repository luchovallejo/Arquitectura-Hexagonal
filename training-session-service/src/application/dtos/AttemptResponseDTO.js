/**
 * DTO de salida: Respuesta de Intento
 */

class AttemptResponseDTO {
  constructor(data) {
    this.success = data.success !== undefined ? data.success : true;
    
    if (this.success) {
      this.data = {
        attemptId: data.attemptId,
        sessionId: data.sessionId,
        gestureId: data.gestureId,
        gestureName: data.gestureName,
        result: data.result,
        precision: data.precision,
        confidence: data.confidence,
        isValid: data.isValid,
        metrics: data.metrics,
        improvementAreas: data.improvementAreas,
        needsBreak: data.needsBreak,
        breakMessage: data.breakMessage
      };
      this.message = data.message || 'Intento registrado exitosamente';
    } else {
      this.data = null;
      this.error = data.error;
      this.waitSeconds = data.waitSeconds;
    }

    this.meta = {
      processingTimeMs: data.processingTimeMs,
      feedbackTimely: data.feedbackTimely,
      timestamp: new Date().toISOString()
    };
  }

  toJSON() {
    return {
      success: this.success,
      data: this.data,
      error: this.error,
      message: this.message,
      meta: this.meta
    };
  }
}

module.exports = AttemptResponseDTO;