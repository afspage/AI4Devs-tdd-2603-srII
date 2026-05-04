const mockCandidateCreate = jest.fn();
const mockCandidateUpdate = jest.fn();
const mockCandidateFindUnique = jest.fn();
const mockEducationCreate = jest.fn();
const mockEducationUpdate = jest.fn();
const mockWorkExperienceCreate = jest.fn();
const mockWorkExperienceUpdate = jest.fn();
const mockResumeCreate = jest.fn();
const mockConnect = jest.fn();
const mockPrismaClient = jest.fn(() => ({
    candidate: {
        create: mockCandidateCreate,
        update: mockCandidateUpdate,
        findUnique: mockCandidateFindUnique,
    },
    education: {
        create: mockEducationCreate,
        update: mockEducationUpdate,
    },
    workExperience: {
        create: mockWorkExperienceCreate,
        update: mockWorkExperienceUpdate,
    },
    resume: {
        create: mockResumeCreate,
    },
    $connect: mockConnect,
}));

const mockPrismaModule = {
    PrismaClient: mockPrismaClient,
    Prisma: {
        PrismaClientInitializationError: class PrismaClientInitializationError extends Error {},
    },
};
jest.mock('@prisma/client', () => mockPrismaModule);

const { addCandidate } = require('../../dist/application/services/candidateService');
const { addCandidateController } = require('../../dist/presentation/controllers/candidateController');

describe('insercion de candidatos', () => {
    const validCandidateForm = {
        firstName: 'Ana',
        lastName: 'Soto',
        email: 'ana.soto@example.com',
        phone: '912345678',
        address: 'Av Siempre Viva 123',
    };

    beforeEach(() => {
        jest.clearAllMocks();
    });

    test('recibe datos validos del formulario desde el controlador y crea el candidato con Prisma mockeado', async () => {
        const createdCandidate = {
            id: 42,
            ...validCandidateForm,
        };
        mockCandidateCreate.mockResolvedValue(createdCandidate);

        const req = {
            body: validCandidateForm,
        };
        const res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn(),
        };

        await addCandidateController(req, res);

        expect(res.status).toHaveBeenCalledWith(201);
        expect(res.json).toHaveBeenCalledWith({
            message: 'Candidate added successfully',
            data: createdCandidate,
        });
        expect(mockCandidateCreate).toHaveBeenCalledTimes(1);
        expect(mockCandidateCreate).toHaveBeenCalledWith({
            data: {
                firstName: 'Ana',
                lastName: 'Soto',
                email: 'ana.soto@example.com',
                phone: '912345678',
                address: 'Av Siempre Viva 123',
            },
        });
    });

    test('rechaza un formulario sin firstName y no intenta guardar en Prisma', async () => {
        const invalidCandidateForm = {
            lastName: 'Soto',
            email: 'ana.soto@example.com',
            phone: '912345678',
            address: 'Av Siempre Viva 123',
        };

        await expect(addCandidate(invalidCandidateForm)).rejects.toThrow('Invalid name');

        expect(mockCandidateCreate).not.toHaveBeenCalled();
        expect(mockEducationCreate).not.toHaveBeenCalled();
        expect(mockWorkExperienceCreate).not.toHaveBeenCalled();
        expect(mockResumeCreate).not.toHaveBeenCalled();
    });

    test('rechaza un formulario sin email y no usa Prisma para persistir', async () => {
        const invalidCandidateForm = {
            firstName: 'Ana',
            lastName: 'Soto',
            phone: '912345678',
            address: 'Av Siempre Viva 123',
        };

        await expect(addCandidate(invalidCandidateForm)).rejects.toThrow('Invalid email');

        expect(mockCandidateCreate).not.toHaveBeenCalled();
        expect(mockCandidateUpdate).not.toHaveBeenCalled();
        expect(mockCandidateFindUnique).not.toHaveBeenCalled();
    });

    test('usa el PrismaClient mockeado y no abre conexion real a base de datos', async () => {
        mockCandidateCreate.mockResolvedValue({
            id: 43,
            ...validCandidateForm,
            email: 'ana.mock@example.com',
        });

        await addCandidate({
            ...validCandidateForm,
            email: 'ana.mock@example.com',
        });

        expect(jest.isMockFunction(mockPrismaClient)).toBe(true);
        expect(mockCandidateCreate).toHaveBeenCalledTimes(1);
        expect(mockConnect).not.toHaveBeenCalled();
        expect(jest.isMockFunction(mockCandidateCreate)).toBe(true);
    });
});
