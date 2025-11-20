/**
 * Entidad GestureAttempt
 * Representa un intento de ejecutar un gesto técnico
 * RN01: Validación de gestos ≥80% precisión (pág. 34)
 */

const Precision = require('../value-objects/Precision');
const AttemptResult = require('../value-objects/AttemptResult');

class GestureAttempt {
  constructor({
    id = null,
    sessionId,
    gestureId,
    attemptTime = new Date(),
    result = 'invalid',
    confidence = null,
    metrics = {},
    keypoints = [],
    evaluatorId = null,
    evaluatedAt = null,
    notes = null
  }) {
    this.id = id;
    this.sessionId = sessionId;
    this.gestureId = gestureId;
    this.attemptTime = attemptTime;
    this._result = new AttemptResult(result);
    this._precision = confidence ? new Precision(confidence * 100) : null;
    this.metrics = metrics; // { potencia, tecnica, velocidad, angulos, etc. }
    this.keypoints = keypoints;
    this.evaluatorId = evaluatorId;
    this.evaluatedAt = evaluatedAt;
    this.notes = notes;
  }

  get result() {
    return this._result.value;
  }

  get precision() {
    return this._precision;
  }

  get confidence() {
    return this._precision ? this._precision.asDecimal() : null;
  }

  /**
   * RN01: Un gesto es válido si precisión ≥ 80%
   */
  get isValid() {
    return this._result.isValid();
  }

  /**
   * Evaluar el intento con métricas calculadas
   */
  evaluate(precision, metrics, evaluatorId = null) {
    this._precision = new Precision(precision);
    this.metrics = { ...this.metrics, ...metrics };
    this.evaluatorId = evaluatorId;
    this.evaluatedAt = new Date();

    // RN01: Determinar resultado según precisión
    if (this._precision.isValid(80.0)) {
      this._result = new AttemptResult('valid');
    } else if (this._precision.value >= 50.0) {
      this._result = new AttemptResult('partial');
    } else {
      this._result = new AttemptResult('invalid');
    }
  }

  /**
   * Obtener áreas de mejora según métricas
   */
  getImprovementAreas() {
    const areas = [];
    
    if (this.metrics.potencia && this.metrics.potencia < 70) {
      areas.push('Aumentar potencia del gesto');
    }
    if (this.metrics.tecnica && this.metrics.tecnica < 75) {
      areas.push('Mejorar técnica de ejecución');
    }
    if (this.metrics.precision_direccion && this.metrics.precision_direccion < 80) {
      areas.push('Ajustar dirección y precisión');
    }

    return areas;
  }

  /**
   * RN04: Verificar si la retroalimentación fue entregada en tiempo
   */
  wasFeedbackTimely() {
    if (!this.evaluatedAt) return false;
    const delay = (this.evaluatedAt - this.attemptTime) / 1000; // segundos
    return delay <= 2.0; // RN04: ≤2 segundos
  }

  toJSON() {
    return {
      id: this.id,
      sessionId: this.sessionId,
      gestureId: this.gestureId,
      attemptTime: this.attemptTime,
      result: this.result,
      confidence: this.confidence,
      precision: this._precision ? this._precision.value : null,
      isValid: this.isValid,
      metrics: this.metrics,
      keypoints: this.keypoints,
      evaluatorId: this.evaluatorId,
      evaluatedAt: this.evaluatedAt,
      feedbackTimely: this.wasFeedbackTimely(),
      improvementAreas: this.getImprovementAreas(),
      notes: this.notes
    };
  }
}

module.exports = GestureAttempt;