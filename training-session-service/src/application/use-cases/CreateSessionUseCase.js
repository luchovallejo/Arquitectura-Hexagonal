/**
 * CASO DE USO: Crear Sesión de Entrenamiento
 * Implementa US-004: Captura de gestos técnicos (pág. 15)
 * Orquesta entidades de dominio y servicios externos
 */

const Session = require('../../domain/entities/Session');
const SessionRulesService = require('../../domain/services/SessionRulesService');
const CreateSessionDTO = require('../dtos/CreateSessionDTO');
const SessionResponseDTO = require('../dtos/SessionResponseDTO');

class CreateSessionUseCase {
  constructor(dependencies) {
    // Inyección de dependencias (Puertos)
    this.sessionRepository = dependencies.sessionRepository; // ISessionRepository
    this.userRepository = dependencies.userRepository;       // IUserRepository
    this.deviceRepository = dependencies.deviceRepository;   // IDeviceRepository
    this.notificationService = dependencies.notificationService; // INotificationService
  }

  /**
   * Ejecutar caso de uso
   * @param {CreateSessionDTO} inputDTO
   * @returns {Promise<SessionResponseDTO>}
   */
  async execute(inputDTO) {
    const startTime = Date.now();

    try {
      // 1. Validar que el usuario existe
      const user = await this.userRepository.findById(inputDTO.userId);
      if (!user) {
        throw new Error(`Usuario ${inputDTO.userId} no encontrado`);
      }

      // 2. Validar dispositivo si se proporciona
      if (inputDTO.deviceId) {
        const device = await this.deviceRepository.findById(inputDTO.deviceId);
        if (!device) {
          throw new Error(`Dispositivo ${inputDTO.deviceId} no encontrado`);
        }
      }

      // 3. Verificar reglas de negocio RN05
      const recentSessions = await this.sessionRepository.findRecentByUserId(
        inputDTO.userId,
        5
      );

      if (inputDTO.plannedGestureId) {
        const validation = SessionRulesService.canStartNewSession(
          recentSessions,
          inputDTO.plannedGestureId
        );

        if (!validation.canStart) {
          throw new Error(validation.reason);
        }
      }

      // 4. Verificar que no hay sesión activa
      const activeSessions = await this.sessionRepository.findActiveByUserId(
        inputDTO.userId
      );

      if (activeSessions.length > 0) {
        throw new Error('Usuario ya tiene una sesión activa. Finalice la sesión actual antes de crear una nueva.');
      }

      // 5. Crear entidad de dominio Session
      const session = new Session({
        userId: inputDTO.userId,
        teamId: inputDTO.teamId,
        deviceId: inputDTO.deviceId,
        location: inputDTO.location,
        notes: inputDTO.notes,
        startedAt: new Date()
      });

      // Validar entidad
      session.validate();

      // 6. Persistir sesión
      const savedSession = await this.sessionRepository.save(session);

      // 7. Notificar inicio de sesión (WebSocket)
      await this.notificationService.notifySessionStarted({
        userId: user.id,
        sessionId: savedSession.id,
        timestamp: savedSession.startedAt
      });

      // 8. Construir DTO de respuesta
      const processingTime = Date.now() - startTime;

      return new SessionResponseDTO({
        id: savedSession.id,
        userId: savedSession.userId,
        teamId: savedSession.teamId,
        deviceId: savedSession.deviceId,
        status: savedSession.status,
        startedAt: savedSession.startedAt,
        location: savedSession.location,
        notes: savedSession.notes,
        processingTimeMs: processingTime,
        message: 'Sesión creada exitosamente'
      });

    } catch (error) {
      // Logging y propagación de error
      console.error('[CreateSessionUseCase] Error:', error);
      throw error;
    }
  }
}

module.exports = CreateSessionUseCase;