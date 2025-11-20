/**
 * ADAPTADOR: Implementación de IProgressTracker
 * Actualiza tabla user_progress en MySQL
 */

const IProgressTracker = require('../../../../application/ports/IProgressTracker');

class ProgressTrackerAdapter extends IProgressTracker {
  constructor(dbConnection) {
    super();
    this.db = dbConnection;
  }

  async updateProgress(data) {
    const connection = await this.db.getConnection();

    try {
      // Buscar o crear registro en user_progress
      const [existing] = await connection.execute(`
        SELECT id, attempts_count, success_rate, best_confidence
        FROM user_progress
        WHERE user_id = ? AND gesture_id = ?
      `, [data.userId, data.gestureId]);

      if (existing.length === 0) {
        // Crear nuevo registro
        await connection.execute(`
          INSERT INTO user_progress (
            user_id, gesture_id, attempts_count, 
            success_rate, best_confidence, last_attempt_at
          ) VALUES (?, ?, 1, ?, ?, NOW())
        `, [
          data.userId,
          data.gestureId,
          data.isValid ? 100.0 : 0.0,
          data.precision
        ]);
      } else {
        // Actualizar existente
        const current = existing[0];
        const newAttemptsCount = current.attempts_count + 1;
        const successCount = data.isValid 
          ? Math.round((current.success_rate / 100) * current.attempts_count) + 1
          : Math.round((current.success_rate / 100) * current.attempts_count);
        const newSuccessRate = (successCount / newAttemptsCount) * 100;
        const newBestConfidence = Math.max(current.best_confidence || 0, data.precision || 0);

        await connection.execute(`
          UPDATE user_progress
          SET attempts_count = ?,
              success_rate = ?,
              best_confidence = ?,
              last_attempt_at = NOW(),
              updated_at = NOW()
          WHERE user_id = ? AND gesture_id = ?
        `, [
          newAttemptsCount,
          newSuccessRate,
          newBestConfidence,
          data.userId,
          data.gestureId
        ]);
      }
    } finally {
      connection.release();
    }
  }

  async updateGlobalProgress(data) {
    // Actualizar estadísticas globales si es necesario
    // Por ahora, ya se actualiza por gesto individualmente
    console.log('[ProgressTracker] Global progress updated for user', data.userId);
  }
}

module.exports = ProgressTrackerAdapter;