/**
 * DTO de entrada: Crear Sesión
 */

class CreateSessionDTO {
  constructor({ userId, teamId, deviceId, location, notes, plannedGestureId }) {
    this.userId = userId;
    this.teamId = teamId || null;
    this.deviceId = deviceId || null;
    this.location = location || null;
    this.notes = notes || null;
    this.plannedGestureId = plannedGestureId || null;

    this.validate();
  }

  validate() {
    if (!this.userId) {
      throw new Error('userId es requerido');
    }
    if (typeof this.userId !== 'number') {
      throw new Error('userId debe ser un número');
    }
  }

  static fromRequest(body) {
    return new CreateSessionDTO({
      userId: parseInt(body.userId),
      teamId: body.teamId ? parseInt(body.teamId) : null,
      deviceId: body.deviceId ? parseInt(body.deviceId) : null,
      location: body.location,
      notes: body.notes,
      plannedGestureId: body.plannedGestureId ? parseInt(body.plannedGestureId) : null
    });
  }
}

module.exports = CreateSessionDTO;