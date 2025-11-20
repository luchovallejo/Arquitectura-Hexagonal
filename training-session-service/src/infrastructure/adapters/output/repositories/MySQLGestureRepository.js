/**
 * Repositorio para Gestos Técnicos
 */

class MySQLGestureRepository {
  constructor(dbConnection) {
    this.db = dbConnection;
  }

  async findById(id) {
    const connection = await this.db.getConnection();
    
    try {
      const [rows] = await connection.execute(`
        SELECT id, code, name, description, difficulty
        FROM gestures
        WHERE id = ?
      `, [id]);

      if (rows.length === 0) return null;

      const row = rows[0];
      return {
        id: row.id,
        code: row.code,
        name: row.name,
        description: row.description,
        difficulty: row.difficulty
      };
    } finally {
      connection.release();
    }
  }

  async findByCode(code) {
    const connection = await this.db.getConnection();
    
    try {
      const [rows] = await connection.execute(`
        SELECT id, code, name, description, difficulty
        FROM gestures
        WHERE code = ?
      `, [code]);

      if (rows.length === 0) return null;

      const row = rows[0];
      return {
        id: row.id,
        code: row.code,
        name: row.name,
        description: row.description,
        difficulty: row.difficulty
      };
    } finally {
      connection.release();
    }
  }

  async findAll() {
    const connection = await this.db.getConnection();
    
    try {
      const [rows] = await connection.execute(`
        SELECT id, code, name, description, difficulty
        FROM gestures
        ORDER BY difficulty, name
      `);

      return rows.map(row => ({
        id: row.id,
        code: row.code,
        name: row.name,
        description: row.description,
        difficulty: row.difficulty
      }));
    } finally {
      connection.release();
    }
  }
}

module.exports = MySQLGestureRepository;