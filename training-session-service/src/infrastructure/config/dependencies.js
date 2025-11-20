/**
 * IoC Container - Inyección de Dependencias
 * Arquitectura Hexagonal: ensamblar todos los componentes
 */

const Database = require('./database');

// Domain
const Session = require('../../domain/entities/Session');
const GestureAttempt = require('../../domain/entities/GestureAttempt');

// Repositories (Adaptadores)
const MySQLSessionRepository = require('../adapters/output/repositories/MySQLSessionRepository');
const MySQLGestureRepository = require('../adapters/output/repositories/MySQLGestureRepository');
const MySQLUserRepository = require('../adapters/output/repositories/MySQLUserRepository');
const MySQLDeviceRepository = require('../adapters/output/repositories/MySQLDeviceRepository'); // ✅ AGREGAR ESTA LÍNEA

// Services (Adaptadores)
const OpenCVValidationService = require('../adapters/output/services/OpenCVValidationService');
const WebSocketNotifier = require('../adapters/output/services/WebSocketNotifier');
const ProgressTrackerAdapter = require('../adapters/output/services/ProgressTrackerAdapter');

// Use Cases
const CreateSessionUseCase = require('../../application/use-cases/CreateSessionUseCase');
const RegisterAttemptUseCase = require('../../application/use-cases/RegisterAttemptUseCase');
const FinishSessionUseCase = require('../../application/use-cases/FinishSessionUseCase');
const GetSessionProgressUseCase = require('../../application/use-cases/GetSessionProgressUseCase');

// Controller
const SessionController = require('../adapters/input/rest/SessionController');

class DependencyContainer {
  constructor(config, io) {
    this.config = config;
    this.io = io;
    this._initialize();
  }

  _initialize() {
    // 1. Infraestructura
    this.database = new Database(this.config.database);

    // 2. Repositorios (Puertos de Salida implementados)
    this.sessionRepository = new MySQLSessionRepository(this.database);
    this.gestureRepository = new MySQLGestureRepository(this.database);
    this.userRepository = new MySQLUserRepository(this.database);
    this.deviceRepository = new MySQLDeviceRepository(this.database); // ✅ AHORA FUNCIONARÁ

    // 3. Servicios Externos (Puertos de Salida implementados)
    this.validationService = new OpenCVValidationService(this.config.openCV);
    this.notificationService = new WebSocketNotifier(this.io);
    this.progressTracker = new ProgressTrackerAdapter(this.database);

    // 4. Casos de Uso (Capa de Aplicación)
    this.createSessionUseCase = new CreateSessionUseCase({
      sessionRepository: this.sessionRepository,
      userRepository: this.userRepository,
      deviceRepository: this.deviceRepository,
      notificationService: this.notificationService
    });

    this.registerAttemptUseCase = new RegisterAttemptUseCase({
      sessionRepository: this.sessionRepository,
      gestureRepository: this.gestureRepository,
      validationService: this.validationService,
      notificationService: this.notificationService,
      progressTracker: this.progressTracker
    });

    this.finishSessionUseCase = new FinishSessionUseCase({
      sessionRepository: this.sessionRepository,
      progressTracker: this.progressTracker,
      notificationService: this.notificationService
    });

    this.getProgressUseCase = new GetSessionProgressUseCase({
      sessionRepository: this.sessionRepository,
      userRepository: this.userRepository
    });

    // 5. Controller (Adaptador Primario)
    this.sessionController = new SessionController({
      createSessionUseCase: this.createSessionUseCase,
      registerAttemptUseCase: this.registerAttemptUseCase,
      finishSessionUseCase: this.finishSessionUseCase,
      getProgressUseCase: this.getProgressUseCase
    });
  }

  getSessionController() {
    return this.sessionController;
  }

  async close() {
    await this.database.close();
  }
}

module.exports = DependencyContainer;