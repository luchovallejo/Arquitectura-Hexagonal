/**
 * Entidad Session - Lógica de negocio pura
 * Implementa US-004: Captura de gestos técnicos (pág. 15)
 * RN05: Control de sesiones consecutivas (pág. 35)
 */

class Session {
  constructor({
    id,
    userId,
    teamId = null,
    deviceId = null,
    startedAt,
    endedAt = null,
    location = null,
    notes = null,
    status = 'active'
  }) {
    this.id = id;
    this.userId = userId;
    this.teamId = teamId;
    this.deviceId = deviceId;
    this.startedAt = startedAt || new Date();
    this.endedAt = endedAt;
    this.location = location;
    this.notes = notes;
    this._status = status;
    this._attempts = [];
    this._consecutiveAttemptsPerGesture = new Map();
  }

  get status() {
    return this._status;
  }

  get attempts() {
    return [...this._attempts]; // Inmutabilidad
  }

  get isActive() {
    return this._status === 'active';
  }

  get duration() {
    if (!this.endedAt) return null;
    return Math.floor((this.endedAt - this.startedAt) / 1000); // segundos
  }

  /**
   * RN05: Validar si puede realizar más intentos del mismo gesto
   * Máximo 3 sesiones consecutivas sin descanso de 10 minutos
   */
  canPerformAttempt(gestureId) {
    if (!this.isActive) {
      return { allowed: false, reason: 'Sesión no está activa' };
    }

    const consecutiveCount = this._consecutiveAttemptsPerGesture.get(gestureId) || 0;
    
    if (consecutiveCount >= 3) {
      const lastAttempt = this._getLastAttemptForGesture(gestureId);
      const timeSinceLastAttempt = (new Date() - lastAttempt.attemptTime) / 1000;
      
      if (timeSinceLastAttempt < 600) { // 10 minutos = 600 segundos
        return { 
          allowed: false, 
          reason: 'Requiere descanso de 10 minutos tras 3 intentos consecutivos (RN05)',
          waitSeconds: Math.ceil(600 - timeSinceLastAttempt)
        };
      }
      
      // Resetear contador si pasó el tiempo
      this._consecutiveAttemptsPerGesture.set(gestureId, 0);
    }

    return { allowed: true };
  }

  /**
   * Registrar un intento de gesto
   */
  addAttempt(attempt) {
    if (!this.isActive) {
      throw new Error('No se pueden agregar intentos a una sesión inactiva');
    }

    const validation = this.canPerformAttempt(attempt.gestureId);
    if (!validation.allowed) {
      throw new Error(validation.reason);
    }

    this._attempts.push(attempt);
    
    // Actualizar contador de intentos consecutivos
    const currentCount = this._consecutiveAttemptsPerGesture.get(attempt.gestureId) || 0;
    this._consecutiveAttemptsPerGesture.set(attempt.gestureId, currentCount + 1);

    // Resetear contadores de otros gestos (no son consecutivos)
    for (const [gestureId, _] of this._consecutiveAttemptsPerGesture) {
      if (gestureId !== attempt.gestureId) {
        this._consecutiveAttemptsPerGesture.set(gestureId, 0);
      }
    }
  }

  /**
   * Finalizar sesión
   */
  finish(notes = null) {
    if (!this.isActive) {
      throw new Error('La sesión ya fue finalizada');
    }

    this.endedAt = new Date();
    this._status = 'completed';
    if (notes) this.notes = notes;
  }

  /**
   * Cancelar sesión
   */
  cancel(reason = null) {
    if (!this.isActive) {
      throw new Error('La sesión ya fue finalizada o cancelada');
    }

    this.endedAt = new Date();
    this._status = 'cancelled';
    if (reason) this.notes = reason;
  }

  /**
   * RN06: Obtener últimos N intentos
   */
  getRecentAttempts(limit = 5) {
    return this._attempts
      .sort((a, b) => b.attemptTime - a.attemptTime)
      .slice(0, limit);
  }

  /**
   * Calcular tasa de éxito de la sesión
   */
  getSuccessRate() {
    if (this._attempts.length === 0) return 0;
    
    const validAttempts = this._attempts.filter(a => a.isValid).length;
    return (validAttempts / this._attempts.length) * 100;
  }

  _getLastAttemptForGesture(gestureId) {
    return this._attempts
      .filter(a => a.gestureId === gestureId)
      .sort((a, b) => b.attemptTime - a.attemptTime)[0];
  }

  /**
   * Validar integridad de la entidad
   */
  validate() {
    if (!this.userId && !this.teamId) {
      throw new Error('Sesión debe tener userId o teamId');
    }
    if (this.endedAt && this.endedAt < this.startedAt) {
      throw new Error('endedAt no puede ser anterior a startedAt');
    }
  }
}

module.exports = Session;