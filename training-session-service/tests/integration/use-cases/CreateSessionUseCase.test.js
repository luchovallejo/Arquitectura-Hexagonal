/**
 * Tests de integración para CreateSessionUseCase
 */

const CreateSessionUseCase = require('../../../src/application/use-cases/CreateSessionUseCase');
const CreateSessionDTO = require('../../../src/application/dtos/CreateSessionDTO');

// Mocks
const mockSessionRepository = {
  save: jest.fn(),
  findActiveByUserId: jest.fn(),
  findRecentByUserId: jest.fn()
};

const mockUserRepository = {
  findById: jest.fn()
};

const mockNotificationService = {
  notifySessionStarted: jest.fn()
};

describe('CreateSessionUseCase Integration', () => {
  let useCase;

  beforeEach(() => {
    jest.clearAllMocks();
    
    useCase = new CreateSessionUseCase({
      sessionRepository: mockSessionRepository,
      userRepository: mockUserRepository,
      deviceRepository: { findById: jest.fn() },
      notificationService: mockNotificationService
    });
  });

  it('debe crear sesión exitosamente', async () => {
    // Arrange
    mockUserRepository.findById.mockResolvedValue({
      id: 100,
      firstName: 'Juan',
      lastName: 'Pérez'
    });

    mockSessionRepository.findActiveByUserId.mockResolvedValue([]);
    mockSessionRepository.findRecentByUserId.mockResolvedValue([]);
    mockSessionRepository.save.mockResolvedValue({
      id: 1,
      userId: 100,
      startedAt: new Date(),
      status: 'active'
    });

    const inputDTO = new CreateSessionDTO({
      userId: 100
    });

    // Act
    const result = await useCase.execute(inputDTO);

    // Assert
    expect(result.data.id).toBe(1);
    expect(result.data.status).toBe('active');
    expect(mockSessionRepository.save).toHaveBeenCalledTimes(1);
    expect(mockNotificationService.notifySessionStarted).toHaveBeenCalledTimes(1);
  });

  it('debe lanzar error si usuario no existe', async () => {
    // Arrange
    mockUserRepository.findById.mockResolvedValue(null);

    const inputDTO = new CreateSessionDTO({
      userId: 999
    });

    // Act & Assert
    await expect(useCase.execute(inputDTO))
      .rejects
      .toThrow('Usuario 999 no encontrado');
  });
});