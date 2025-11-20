class GetProgressDTO {
  constructor({ userId }) {
    this.userId = userId;

    this.validate();
  }

  validate() {
    if (!this.userId) {
      throw new Error('userId es requerido');
    }
  }
}

module.exports = GetProgressDTO;