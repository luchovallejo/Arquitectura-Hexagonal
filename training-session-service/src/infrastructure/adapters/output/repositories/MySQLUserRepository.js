/**
 * Repositorio para Usuarios
 */

class MySQLUserRepository {
  constructor(dbConnection) {
    this.db = dbConnection;
  }

  async findById(id) {
    const connection = await this.db.getConnection();
    
    try {
      const [rows] = await connection.execute(`
        SELECT 
          id, cedula, first_name, last_name, 
          email, role, phone, avatar_url, is_active
        FROM users
        WHERE id = ?
      `, [id]);

      if (rows.length === 0) return null;

      const row = rows[0];
      return {
        id: row.id,
        cedula: row.cedula,
        firstName: row.first_name,
        lastName: row.last_name,
        email: row.email,
        role: row.role,
        phone: row.phone,
        avatarUrl: row.avatar_url,
        isActive: row.is_active === 1
      };
    } finally {
      connection.release();
    }
  }

  async findByEmail(email) {
    const connection = await this.db.getConnection();
    
    try {
      const [rows] = await connection.execute(`
        SELECT 
          id, cedula, first_name, last_name, 
          email, role, phone, avatar_url, is_active
        FROM users
        WHERE email = ?
      `, [email]);

      if (rows.length === 0) return null;

      const row = rows[0];
      return {
        id: row.id,
        cedula: row.cedula,
        firstName: row.first_name,
        lastName: row.last_name,
        email: row.email,
        role: row.role,
        phone: row.phone,
        avatarUrl: row.avatar_url,
        isActive: row.is_active === 1
      };
    } finally {
      connection.release();
    }
  }
}

module.exports = MySQLUserRepository;