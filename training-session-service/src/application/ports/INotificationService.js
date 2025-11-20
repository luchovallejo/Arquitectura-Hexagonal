/**
 * PUERTO DE SALIDA: Interface para notificaciones
 * El dominio NO conoce WebSockets, solo esta abstracción
 */

class INotificationService {
  async notifySessionStarted(data) {
    throw new Error('Método notifySessionStarted() debe ser implementado');
  }

  async notifySessionFinished(data) {
    throw new Error('Método notifySessionFinished() debe ser implementado');
  }

  async sendFeedback(data) {
    throw new Error('Método sendFeedback() debe ser implementado');
  }

  async sendBreakAlert(data) {
    throw new Error('Método sendBreakAlert() debe ser implementado');
  }

  async sendAchievement(data) {
    throw new Error('Método sendAchievement() debe ser implementado');
  }
}

module.exports = INotificationService;