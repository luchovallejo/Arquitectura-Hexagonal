/**
 * Value Object: Precision
 * Inmutable, representa precisión de un gesto (0-100%)
 * RN01: Precisión ≥ 80% para ser válido
 */

class Precision {
  constructor(value) {
    if (typeof value !== 'number' || isNaN(value)) {
      throw new Error('Precisión debe ser un número');
    }
    if (value < 0 || value > 100) {
      throw new Error('Precisión debe estar entre 0 y 100');
    }
    
    this._value = parseFloat(value.toFixed(2));
    Object.freeze(this); // Inmutabilidad
  }

  get value() {
    return this._value;
  }

  /**
   * RN01: Validar según criterio (por defecto 80%)
   */
  isValid(threshold = 80.0) {
    return this._value >= threshold;
  }

  asDecimal() {
    return this._value / 100;
  }

  toString() {
    return `${this._value}%`;
  }

  equals(other) {
    return other instanceof Precision && this._value === other._value;
  }
}

module.exports = Precision;