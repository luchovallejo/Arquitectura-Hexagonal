/**
 * DTO de salida: Respuesta de Sesión
 */

class SessionResponseDTO {
  constructor(data) {
    this.success = true;
    this.data = {
      id: data.id,
      userId: data.userId,
      teamId: data.teamId,
      deviceId: data.deviceId,
      status: data.status,
      startedAt: data.startedAt,
      endedAt: data.endedAt,
      duration: data.duration,
      location: data.location,
      notes: data.notes,
      totalAttempts: data.totalAttempts,
      validAttempts: data.validAttempts,
      successRate: data.successRate,
      effectiveness: data.effectiveness,
      canAccessAdvanced: data.canAccessAdvanced
    };
    this.message = data.message || 'Operación exitosa';
    this.processingTimeMs = data.processingTimeMs;
  }

  toJSON() {
    return {
      success: this.success,
      data: this.data,
      message: this.message,
      meta: {
        processingTimeMs: this.processingTimeMs,
        timestamp: new Date().toISOString()
      }
    };
  }
}

module.exports = SessionResponseDTO;