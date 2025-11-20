/**
 * Configuración de Variables de Entorno
 */

require('dotenv').config();

module.exports = {
  port: process.env.PORT || 3000,
  
  database: {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'root',
    database: process.env.DB_NAME || 'cipas_system',
    connectionLimit: parseInt(process.env.DB_POOL_SIZE) || 10
  },

  jwt: {
    secret: process.env.JWT_SECRET || 'supersecretkey123',
    expiresIn: process.env.JWT_EXPIRES_IN || '24h'
  },

  openCV: {
    openCVServiceUrl: process.env.OPENCV_SERVICE_URL || 'http://localhost:5000',
    timeout: parseInt(process.env.OPENCV_TIMEOUT) || 2000
  },

  cors: {
    origin: process.env.CORS_ORIGIN || '*',
    credentials: true
  }
};