import { Test, TestingModule } from '@nestjs/testing';
import { AssessmentsService } from './assessments.service.js';
import { PrismaService } from '../prisma.service.js';
import { NotFoundException } from '@nestjs/common';

describe('AssessmentsService', () => {
  let service: AssessmentsService;

  const mockPrisma = {
    assessment: {
      create: vi.fn(),
      findMany: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AssessmentsService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = module.get<AssessmentsService>(AssessmentsService);
  });

  afterEach(() => vi.clearAllMocks());

  it('should calculate IMC automatically', async () => {
    const dto = { studentId: 's1', personalId: 'p1', weight: 80, height: 2 };
    mockPrisma.assessment.create.mockResolvedValue({ id: 1, ...dto, imc: 20 });

    await service.create(dto as any);
    expect(mockPrisma.assessment.create).toHaveBeenCalledWith({
      data: expect.objectContaining({ imc: 20 }),
    });
  });

  it('should find all assessments by studentId', async () => {
    mockPrisma.assessment.findMany.mockResolvedValue([]);
    await service.findAll('s1');
    expect(mockPrisma.assessment.findMany).toHaveBeenCalledWith({
      where: { studentId: 's1' },
      orderBy: { date: 'desc' },
    });
  });

  it('should find all assessments by personalId', async () => {
    mockPrisma.assessment.findMany.mockResolvedValue([]);
    await service.findAll(undefined, 'p1');
    expect(mockPrisma.assessment.findMany).toHaveBeenCalledWith({
      where: { personalId: 'p1' },
      orderBy: { date: 'desc' },
    });
  });

  it('should find one assessment', async () => {
    mockPrisma.assessment.findUnique.mockResolvedValue({ id: 1 });
    const result = await service.findOne(1);
    expect(result.id).toBe(1);
  });

  it('should throw if not found', async () => {
    mockPrisma.assessment.findUnique.mockResolvedValue(null);
    await expect(service.findOne(99)).rejects.toThrow(NotFoundException);
  });

  it('should update an assessment', async () => {
    mockPrisma.assessment.update.mockResolvedValue({ id: 1 });
    await service.update(1, { weight: 85 });
    expect(mockPrisma.assessment.update).toHaveBeenCalled();
  });

  it('should map P2025 update failures to NotFoundException', async () => {
    mockPrisma.assessment.update.mockRejectedValue({ code: 'P2025' });
    await expect(service.update(1, {})).rejects.toThrow(NotFoundException);
  });

  it('rethrows unexpected update failures', async () => {
    mockPrisma.assessment.update.mockRejectedValue(new Error('db down'));
    await expect(service.update(1, {})).rejects.toThrow('db down');
  });

  it('should remove an assessment', async () => {
    mockPrisma.assessment.delete.mockResolvedValue({ id: 1 });
    await service.remove(1);
    expect(mockPrisma.assessment.delete).toHaveBeenCalled();
  });

  it('should map P2025 delete failures to NotFoundException', async () => {
    mockPrisma.assessment.delete.mockRejectedValue({ code: 'P2025' });
    await expect(service.remove(1)).rejects.toThrow(NotFoundException);
  });

  it('rethrows unexpected delete failures', async () => {
    mockPrisma.assessment.delete.mockRejectedValue(new Error('db down'));
    await expect(service.remove(1)).rejects.toThrow('db down');
  });
});
