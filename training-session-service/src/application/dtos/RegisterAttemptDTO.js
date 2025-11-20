/**
 * DTO de entrada: Registrar Intento
 */

class RegisterAttemptDTO {
  constructor({ sessionId, gestureId, keypoints, metrics }) {
    this.sessionId = sessionId;
    this.gestureId = gestureId;
    this.keypoints = keypoints || [];
    this.metrics = metrics || {};

    this.validate();
  }

  validate() {
    if (!this.sessionId || !this.gestureId) {
      throw new Error('sessionId y gestureId son requeridos');
    }
    if (!Array.isArray(this.keypoints)) {
      throw new Error('keypoints debe ser un array');
    }
    if (this.keypoints.length === 0) {
      throw new Error('keypoints no puede estar vacío');
    }
  }

  static fromRequest(body) {
    return new RegisterAttemptDTO({
      sessionId: parseInt(body.sessionId),
      gestureId: parseInt(body.gestureId),
      keypoints: body.keypoints,
      metrics: body.metrics || {}
    });
  }
}

module.exports = RegisterAttemptDTO;