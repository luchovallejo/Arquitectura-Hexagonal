/**
 * Value Object: AttemptResult
 * Resultado de un intento: valid, invalid, partial
 */

class AttemptResult {
  static VALID = 'valid';
  static INVALID = 'invalid';
  static PARTIAL = 'partial';

  static ALLOWED_VALUES = [
    AttemptResult.VALID,
    AttemptResult.INVALID,
    AttemptResult.PARTIAL
  ];

  constructor(value) {
    if (!AttemptResult.ALLOWED_VALUES.includes(value)) {
      throw new Error(`Resultado inválido: ${value}. Valores permitidos: ${AttemptResult.ALLOWED_VALUES.join(', ')}`);
    }
    
    this._value = value;
    Object.freeze(this);
  }

  get value() {
    return this._value;
  }

  isValid() {
    return this._value === AttemptResult.VALID;
  }

  isPartial() {
    return this._value === AttemptResult.PARTIAL;
  }

  isInvalid() {
    return this._value === AttemptResult.INVALID;
  }

  toString() {
    return this._value;
  }

  equals(other) {
    return other instanceof AttemptResult && this._value === other._value;
  }
}

module.exports = AttemptResult;