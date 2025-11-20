/**
 * ADAPTADOR DE SALIDA: Implementación MySQL de ISessionRepository
 * Convierte entidades de dominio ↔ registros de base de datos
 */

const ISessionRepository = require('../../../../domain/repositories/ISessionRepository');
const Session = require('../../../../domain/entities/Session');
const GestureAttempt = require('../../../../domain/entities/GestureAttempt');

class MySQLSessionRepository extends ISessionRepository {
  constructor(dbConnection) {
    super();
    this.db = dbConnection;
  }

  /**
   * Guardar o actualizar sesión
   * @param {Session} session
   * @returns {Promise<Session>}
   */
  async save(session) {
    const connection = await this.db.getConnection();

    try {
      if (session.id) {
        // UPDATE
        await connection.execute(`
          UPDATE sessions 
          SET ended_at = ?, 
              location = ?, 
              notes = ?
          WHERE id = ?
        `, [
          session.endedAt,
          session.location,
          session.notes,
          session.id
        ]);

        return session;
      } else {
        // INSERT
        const [result] = await connection.execute(`
          INSERT INTO sessions (
            user_id, team_id, device_id, 
            started_at, location, notes, created_at
          ) VALUES (?, ?, ?, ?, ?, ?, NOW())
        `, [
          session.userId,
          session.teamId,
          session.deviceId,
          session.startedAt,
          session.location,
          session.notes
        ]);

        session.id = result.insertId;
        return session;
      }
    } finally {
      connection.release();
    }
  }

  /**
   * Encontrar sesión por ID
   * @param {number} id
   * @returns {Promise<Session|null>}
   */
  async findById(id) {
    const connection = await this.db.getConnection();

    try {
      const [rows] = await connection.execute(`
        SELECT 
          id, user_id, team_id, device_id,
          started_at, ended_at, location, notes
        FROM sessions
        WHERE id = ?
      `, [id]);

      if (rows.length === 0) return null;

      const sessionData = this._mapRowToSession(rows[0]);
      const session = new Session(sessionData);

      // Cargar intentos asociados
      const attempts = await this.findAttemptsBySessionId(id);
      attempts.forEach(attempt => {
        try {
          session._attempts.push(attempt);
          // Reconstruir contador de intentos consecutivos
          const currentCount = session._consecutiveAttemptsPerGesture.get(attempt.gestureId) || 0;
          session._consecutiveAttemptsPerGesture.set(attempt.gestureId, currentCount + 1);
        } catch (err) {
          // Ignorar intentos que no cumplen validaciones
          console.warn(`Intento ${attempt.id} no pudo agregarse a sesión:`, err.message);
        }
      });

      return session;
    } finally {
      connection.release();
    }
  }

  /**
   * Encontrar sesiones activas por usuario
   * @param {number} userId
   * @returns {Promise<Session[]>}
   */
  async findActiveByUserId(userId) {
    const connection = await this.db.getConnection();

    try {
      const [rows] = await connection.execute(`
        SELECT 
          id, user_id, team_id, device_id,
          started_at, ended_at, location, notes
        FROM sessions
        WHERE user_id = ? AND ended_at IS NULL
        ORDER BY started_at DESC
      `, [userId]);

      return rows.map(row => new Session(this._mapRowToSession(row)));
    } finally {
      connection.release();
    }
  }

  /**
   * RN06: Encontrar últimas N sesiones por usuario
   * @param {number} userId
   * @param {number} limit
   * @returns {Promise<Session[]>}
   */
  async findRecentByUserId(userId, limit = 5) {
    const connection = await this.db.getConnection();

    try {
      const [rows] = await connection.execute(`
        SELECT 
          id, user_id, team_id, device_id,
          started_at, ended_at, location, notes
        FROM sessions
        WHERE user_id = ? AND ended_at IS NOT NULL
        ORDER BY started_at DESC
        LIMIT ?
      `, [userId, limit]);

      const sessions = [];
      for (const row of rows) {
        const session = new Session(this._mapRowToSession(row));
        const attempts = await this.findAttemptsBySessionId(session.id);
        attempts.forEach(attempt => {
          try {
            session._attempts.push(attempt);
          } catch (err) {
            console.warn(`Intento ${attempt.id} no pudo agregarse:`, err.message);
          }
        });
        sessions.push(session);
      }

      return sessions;
    } finally {
      connection.release();
    }
  }

  /**
   * Guardar intento de gesto
   * @param {GestureAttempt} attempt
   * @returns {Promise<GestureAttempt>}
   */
  async saveAttempt(attempt) {
    const connection = await this.db.getConnection();

    try {
      const [result] = await connection.execute(`
        INSERT INTO gesture_attempts (
          session_id, gesture_id, attempt_time, result,
          confidence, metrics, keypoints, 
          evaluator_id, evaluated_at, notes
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        attempt.sessionId,
        attempt.gestureId,
        attempt.attemptTime,
        attempt.result,
        attempt.confidence,
        JSON.stringify(attempt.metrics),
        JSON.stringify(attempt.keypoints),
        attempt.evaluatorId,
        attempt.evaluatedAt,
        attempt.notes
      ]);

      attempt.id = result.insertId;
      return attempt;
    } finally {
      connection.release();
    }
  }

  /**
   * Obtener intentos de una sesión
   * @param {number} sessionId
   * @returns {Promise<GestureAttempt[]>}
   */
  async findAttemptsBySessionId(sessionId) {
    const connection = await this.db.getConnection();

    try {
      const [rows] = await connection.execute(`
        SELECT 
          id, session_id, gesture_id, attempt_time,
          result, confidence, metrics, keypoints,
          evaluator_id, evaluated_at, notes
        FROM gesture_attempts
        WHERE session_id = ?
        ORDER BY attempt_time ASC
      `, [sessionId]);

      return rows.map(row => {
        return new GestureAttempt({
          id: row.id,
          sessionId: row.session_id,
          gestureId: row.gesture_id,
          attemptTime: row.attempt_time,
          result: row.result,
          confidence: row.confidence,
          metrics: row.metrics ? JSON.parse(row.metrics) : {},
          keypoints: row.keypoints ? JSON.parse(row.keypoints) : [],
          evaluatorId: row.evaluator_id,
          evaluatedAt: row.evaluated_at,
          notes: row.notes
        });
      });
    } finally {
      connection.release();
    }
  }

  /**
   * Helper: Mapear fila SQL → datos de sesión
   */
  _mapRowToSession(row) {
    return {
      id: row.id,
      userId: row.user_id,
      teamId: row.team_id,
      deviceId: row.device_id,
      startedAt: row.started_at,
      endedAt: row.ended_at,
      location: row.location,
      notes: row.notes,
      status: row.ended_at ? 'completed' : 'active'
    };
  }
}

module.exports = MySQLSessionRepository;