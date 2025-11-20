/**
 * Tests unitarios para la entidad Session
 */

const Session = require('../../../../src/domain/entities/Session');
const GestureAttempt = require('../../../../src/domain/entities/GestureAttempt');

describe('Session Entity', () => {
  describe('Constructor', () => {
    it('debe crear sesión con datos válidos', () => {
      const session = new Session({
        id: 1,
        userId: 100,
        startedAt: new Date()
      });

      expect(session.id).toBe(1);
      expect(session.userId).toBe(100);
      expect(session.isActive).toBe(true);
    });

    it('debe lanzar error si no hay userId ni teamId', () => {
      const session = new Session({
        id: 1,
        userId: null,
        teamId: null
      });

      expect(() => session.validate()).toThrow('Sesión debe tener userId o teamId');
    });
  });

  describe('canPerformAttempt', () => {
    it('debe permitir primer intento de un gesto', () => {
      const session = new Session({
        id: 1,
        userId: 100
      });

      const validation = session.canPerformAttempt(1);

      expect(validation.allowed).toBe(true);
    });

    it('debe bloquear tras 3 intentos consecutivos (RN05)', () => {
      const session = new Session({
        id: 1,
        userId: 100
      });

      // Agregar 3 intentos del mismo gesto
      for (let i = 0; i < 3; i++) {
        const attempt = new GestureAttempt({
          sessionId: 1,
          gestureId: 1,
          keypoints: []
        });
        session.addAttempt(attempt);
      }

      const validation = session.canPerformAttempt(1);

      expect(validation.allowed).toBe(false);
      expect(validation.reason).toContain('Requiere descanso');
    });
  });

  describe('getSuccessRate', () => {
    it('debe calcular tasa de éxito correctamente', () => {
      const session = new Session({
        id: 1,
        userId: 100
      });

      // 2 válidos de 4 intentos = 50%
      for (let i = 0; i < 2; i++) {
        const attempt = new GestureAttempt({
          sessionId: 1,
          gestureId: 1,
          keypoints: []
        });
        attempt.evaluate(85, {}, 'system'); // 85% = válido
        session._attempts.push(attempt);
      }

      for (let i = 0; i < 2; i++) {
        const attempt = new GestureAttempt({
          sessionId: 1,
          gestureId: 1,
          keypoints: []
        });
        attempt.evaluate(60, {}, 'system'); // 60% = inválido
        session._attempts.push(attempt);
      }

      expect(session.getSuccessRate()).toBe(50);
    });
  });
});