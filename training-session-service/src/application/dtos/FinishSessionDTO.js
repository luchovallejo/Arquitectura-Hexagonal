class FinishSessionDTO {
  constructor({ sessionId, userId, notes }) {
    this.sessionId = sessionId;
    this.userId = userId;
    this.notes = notes || null;

    this.validate();
  }

  validate() {
    if (!this.sessionId || !this.userId) {
      throw new Error('sessionId y userId son requeridos');
    }
  }
}

module.exports = FinishSessionDTO;