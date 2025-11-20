/**
 * CASO DE USO: Registrar Intento de Gesto
 * Implementa US-005: Validar gestos con ≥80% precisión (pág. 15)
 * RN01, RN04: Validación y retroalimentación ≤2s
 */

const GestureAttempt = require('../../domain/entities/GestureAttempt');
const RegisterAttemptDTO = require('../dtos/RegisterAttemptDTO');
const AttemptResponseDTO = require('../dtos/AttemptResponseDTO');

class RegisterAttemptUseCase {
  constructor(dependencies) {
    this.sessionRepository = dependencies.sessionRepository;
    this.gestureRepository = dependencies.gestureRepository;
    this.validationService = dependencies.validationService; // OpenCV/ML
    this.notificationService = dependencies.notificationService;
    this.progressTracker = dependencies.progressTracker;
  }

  /**
   * Ejecutar caso de uso
   * @param {RegisterAttemptDTO} inputDTO
   * @returns {Promise<AttemptResponseDTO>}
   */
  async execute(inputDTO) {
    const startTime = Date.now();

    try {
      // 1. Obtener sesión activa
      const session = await this.sessionRepository.findById(inputDTO.sessionId);
      if (!session) {
        throw new Error(`Sesión ${inputDTO.sessionId} no encontrada`);
      }

      if (!session.isActive) {
        throw new Error('La sesión no está activa');
      }

      // 2. Validar que el gesto existe
      const gesture = await this.gestureRepository.findById(inputDTO.gestureId);
      if (!gesture) {
        throw new Error(`Gesto ${inputDTO.gestureId} no encontrado`);
      }

      // 3. Aplicar regla de negocio RN05
      const canPerform = session.canPerformAttempt(inputDTO.gestureId);
      if (!canPerform.allowed) {
        return new AttemptResponseDTO({
          success: false,
          error: canPerform.reason,
          waitSeconds: canPerform.waitSeconds
        });
      }

      // 4. Crear entidad GestureAttempt
      const attempt = new GestureAttempt({
        sessionId: session.id,
        gestureId: gesture.id,
        keypoints: inputDTO.keypoints,
        attemptTime: new Date()
      });

      // 5. VALIDAR GESTO con servicio externo (OpenCV/MediaPipe)
      const validationResult = await this.validationService.validateGesture({
        gestureType: gesture.code,
        keypoints: inputDTO.keypoints,
        metrics: inputDTO.metrics || {}
      });

      // 6. Evaluar intento con resultados de validación
      attempt.evaluate(
        validationResult.precision,
        validationResult.metrics,
        'system' // evaluatorId
      );

      // 7. Agregar intento a la sesión (aplica reglas de dominio)
      session.addAttempt(attempt);

      // 8. Persistir
      const savedAttempt = await this.sessionRepository.saveAttempt(attempt);
      await this.sessionRepository.save(session); // Actualizar sesión

      // 9. Actualizar progreso del usuario
      await this.progressTracker.updateProgress({
        userId: session.userId,
        gestureId: gesture.id,
        isValid: attempt.isValid,
        precision: attempt.confidence
      });

      // 10. RN04: Enviar retroalimentación en tiempo real
      const processingTime = Date.now() - startTime;
      
      await this.notificationService.sendFeedback({
        userId: session.userId,
        sessionId: session.id,
        attemptId: savedAttempt.id,
        result: attempt.result,
        precision: attempt.precision.value,
        isValid: attempt.isValid,
        improvementAreas: attempt.getImprovementAreas(),
        processingTimeMs: processingTime,
        timely: processingTime <= 2000 // RN04
      });

      // 11. Verificar si necesita descanso
      const breakCheck = require('../../domain/services/SessionRulesService').checkBreakRequired(session);

      if (breakCheck.needsBreak) {
        await this.notificationService.sendBreakAlert({
          userId: session.userId,
          message: breakCheck.message
        });
      }

      // 12. Construir respuesta
      return new AttemptResponseDTO({
        success: true,
        attemptId: savedAttempt.id,
        sessionId: session.id,
        gestureId: gesture.id,
        gestureName: gesture.name,
        result: attempt.result,
        precision: attempt.precision.value,
        confidence: attempt.confidence,
        isValid: attempt.isValid,
        metrics: validationResult.metrics,
        improvementAreas: attempt.getImprovementAreas(),
        processingTimeMs: processingTime,
        feedbackTimely: processingTime <= 2000,
        needsBreak: breakCheck.needsBreak,
        breakMessage: breakCheck.message
      });

    } catch (error) {
      console.error('[RegisterAttemptUseCase] Error:', error);
      throw error;
    }
  }
}

module.exports = RegisterAttemptUseCase;