/**
 * Punto de Entrada del Microservicio
 * Training Session Service - Arquitectura Hexagonal
 */

const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const config = require('./config/env');
const DependencyContainer = require('./config/dependencies');
const createRoutes = require('./adapters/input/rest/routes');

class TrainingSessionServer {
  constructor() {
    this.app = express();
    this.server = http.createServer(this.app);
    this.io = new Server(this.server, {
      cors: config.cors
    });

    this._setupMiddlewares();
    this._setupDependencies();
    this._setupRoutes();
    this._setupWebSocket();
    this._setupErrorHandlers();
  }

  _setupMiddlewares() {
    // Security
    this.app.use(helmet());

    // CORS
    this.app.use(cors(config.cors));

    // Body parsing
    this.app.use(express.json({ limit: '10mb' }));
    this.app.use(express.urlencoded({ extended: true, limit: '10mb' }));

    // Logging
    this.app.use(morgan('combined'));

    console.log('✅ Middlewares configurados');
  }

  _setupDependencies() {
    // Inicializar contenedor IoC
    this.container = new DependencyContainer(config, this.io);
    console.log('✅ Contenedor de dependencias inicializado');
  }

  _setupRoutes() {
    // Health check público
    this.app.get('/health', (req, res) => {
      res.status(200).json({
        status: 'healthy',
        service: 'training-session-service',
        version: '1.0.0',
        timestamp: new Date().toISOString()
      });
    });

    // API Routes
    const sessionController = this.container.getSessionController();
    const apiRoutes = createRoutes(sessionController);
    this.app.use('/api', apiRoutes);

    console.log('✅ Rutas configuradas');
  }

  _setupWebSocket() {
    this.io.on('connection', (socket) => {
      console.log(`🔌 Cliente conectado: ${socket.id}`);

      // Unirse a sala de usuario
      socket.on('join:user', (userId) => {
        socket.join(`user_${userId}`);
        console.log(`Usuario ${userId} unido a su sala`);
      });

      socket.on('disconnect', () => {
        console.log(`🔌 Cliente desconectado: ${socket.id}`);
      });
    });

    console.log('✅ WebSocket configurado');
  }

  _setupErrorHandlers() {
    // 404 Handler
    this.app.use((req, res) => {
      res.status(404).json({
        success: false,
        error: 'Endpoint no encontrado',
        path: req.path
      });
    });

    // Error Handler Global
    this.app.use((err, req, res, next) => {
      console.error('❌ Error no manejado:', err);
      
      res.status(err.status || 500).json({
        success: false,
        error: process.env.NODE_ENV === 'production' 
          ? 'Error interno del servidor' 
          : err.message,
        stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
      });
    });

    console.log('✅ Handlers de error configurados');
  }

  async start() {
    try {
      // Test database connection
      const dbConnected = await this.container.database.testConnection();
      if (!dbConnected) {
        throw new Error('No se pudo conectar a la base de datos');
      }

      // Start server
      this.server.listen(config.port, () => {
        console.log('\n========================================');
        console.log('🚀 TRAINING SESSION SERVICE');
        console.log('========================================');
        console.log(`📡 HTTP Server: http://localhost:${config.port}`);
        console.log(`🔌 WebSocket: ws://localhost:${config.port}`);
        console.log(`🗄️  Database: ${config.database.database}`);
        console.log(`🏗️  Architecture: Hexagonal (Ports & Adapters)`);
        console.log('========================================\n');
      });
    } catch (error) {
      console.error('❌ Error al iniciar el servidor:', error);
      process.exit(1);
    }
  }

  async stop() {
    console.log('\n🛑 Cerrando servidor....');
    // Cerrar conexiones
    await this.container.close();

    // Cerrar servidor HTTP
    this.server.close(() => {
        console.log('✅ Servidor cerrado correctamente');
        process.exit(0);
    });
    }
}
// Iniciar servidor
const server = new TrainingSessionServer();
// Manejo de señales para cierre graceful
process.on('SIGTERM', () => server.stop());
process.on('SIGINT', () => server.stop());
// Iniciar
server.start();
module.exports = TrainingSessionServer;