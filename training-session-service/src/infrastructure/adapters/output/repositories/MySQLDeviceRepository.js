/**
 * Repositorio para Dispositivos
 * Implementa queries a la tabla 'devices'
 */

class MySQLDeviceRepository {
  constructor(dbConnection) {
    this.db = dbConnection;
  }

  /**
   * Buscar dispositivo por ID
   * @param {number} id
   * @returns {Promise<Object|null>}
   */
  async findById(id) {
    const connection = await this.db.getConnection();
    
    try {
      const [rows] = await connection.execute(`
        SELECT 
          id, owner_id, device_identifier, 
          device_type, config, last_seen, created_at
        FROM devices
        WHERE id = ?
      `, [id]);

      if (rows.length === 0) return null;

      const row = rows[0];
      return {
        id: row.id,
        ownerId: row.owner_id,
        deviceIdentifier: row.device_identifier,
        deviceType: row.device_type,
        config: row.config ? JSON.parse(row.config) : {},
        lastSeen: row.last_seen,
        createdAt: row.created_at
      };
    } finally {
      connection.release();
    }
  }

  /**
   * Buscar dispositivo por identificador único
   * @param {string} deviceIdentifier
   * @returns {Promise<Object|null>}
   */
  async findByIdentifier(deviceIdentifier) {
    const connection = await this.db.getConnection();
    
    try {
      const [rows] = await connection.execute(`
        SELECT 
          id, owner_id, device_identifier, 
          device_type, config, last_seen, created_at
        FROM devices
        WHERE device_identifier = ?
      `, [deviceIdentifier]);

      if (rows.length === 0) return null;

      const row = rows[0];
      return {
        id: row.id,
        ownerId: row.owner_id,
        deviceIdentifier: row.device_identifier,
        deviceType: row.device_type,
        config: row.config ? JSON.parse(row.config) : {},
        lastSeen: row.last_seen,
        createdAt: row.created_at
      };
    } finally {
      connection.release();
    }
  }

  /**
   * Actualizar última vez visto del dispositivo
   * @param {number} id
   * @returns {Promise<void>}
   */
  async updateLastSeen(id) {
    const connection = await this.db.getConnection();
    
    try {
      await connection.execute(`
        UPDATE devices 
        SET last_seen = NOW()
        WHERE id = ?
      `, [id]);
    } finally {
      connection.release();
    }
  }

  /**
   * Obtener dispositivos de un usuario
   * @param {number} ownerId
   * @returns {Promise<Array>}
   */
  async findByOwnerId(ownerId) {
    const connection = await this.db.getConnection();
    
    try {
      const [rows] = await connection.execute(`
        SELECT 
          id, owner_id, device_identifier, 
          device_type, config, last_seen, created_at
        FROM devices
        WHERE owner_id = ?
        ORDER BY created_at DESC
      `, [ownerId]);

      return rows.map(row => ({
        id: row.id,
        ownerId: row.owner_id,
        deviceIdentifier: row.device_identifier,
        deviceType: row.device_type,
        config: row.config ? JSON.parse(row.config) : {},
        lastSeen: row.last_seen,
        createdAt: row.created_at
      }));
    } finally {
      connection.release();
    }
  }

  /**
   * Guardar nuevo dispositivo
   * @param {Object} device
   * @returns {Promise<Object>}
   */
  async save(device) {
    const connection = await this.db.getConnection();
    
    try {
      const [result] = await connection.execute(`
        INSERT INTO devices (
          owner_id, device_identifier, device_type, 
          config, last_seen, created_at
        ) VALUES (?, ?, ?, ?, NOW(), NOW())
      `, [
        device.ownerId,
        device.deviceIdentifier,
        device.deviceType,
        JSON.stringify(device.config || {})
      ]);

      return {
        ...device,
        id: result.insertId,
        createdAt: new Date(),
        lastSeen: new Date()
      };
    } finally {
      connection.release();
    }
  }
}

module.exports = MySQLDeviceRepository;