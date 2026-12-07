import { Logger } from '@nestjs/common';
import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
  type ServiceOutputTypes,
} from '@aws-sdk/client-s3';
import { LessThan, QueryFailedError, type Repository } from 'typeorm';
import { Attendance } from './attendance.entity';
import { AttendanceService } from './attendance.service';

type StorageCommand = PutObjectCommand | GetObjectCommand | DeleteObjectCommand;
type SendStorageCommand = (
  command: StorageCommand,
) => Promise<ServiceOutputTypes>;

describe('AttendanceService', () => {
  const photo = { buffer: Buffer.from('photo bytes') } as Express.Multer.File;
  const submittedAt = new Date('2026-01-01T00:00:00Z');
  let records: jest.Mocked<
    Pick<Repository<Attendance>, 'create' | 'save' | 'find' | 'findOne'>
  >;
  let service: AttendanceService;
  let send: jest.SpiedFunction<SendStorageCommand>;

  beforeEach(() => {
    records = {
      create: jest.fn(),
      save: jest.fn(),
      find: jest.fn(),
      findOne: jest.fn(),
    };
    records.create.mockImplementation((record) => record as Attendance);
    service = new AttendanceService(
      records as unknown as Repository<Attendance>,
    );
    // These tests use the promise overload, without a callback.
    const storage: { send: SendStorageCommand } = S3Client.prototype;
    send = jest.spyOn(storage, 'send').mockResolvedValue({ $metadata: {} });
    jest.spyOn(Logger.prototype, 'error').mockImplementation(() => {});
  });

  afterEach(() => jest.restoreAllMocks());

  it('saves the same key it uploaded and returns the persisted timestamp', async () => {
    records.save.mockResolvedValue({ id: 9, submittedAt } as Attendance);
    await expect(service.submit(42, photo)).resolves.toEqual({
      id: 9,
      employeeId: 42,
      submittedAt,
    });
    const command = send.mock.calls[0][0] as PutObjectCommand;
    expect(command).toBeInstanceOf(PutObjectCommand);
    expect(command.input.Body).toEqual(photo.buffer);
    expect(command.input.Key).toMatch(/^employees\/42\//);
    expect(records.save).toHaveBeenCalledWith({
      employee: { id: 42 },
      photoKey: command.input.Key,
    });
  });

  it('does not save an attendance row when upload fails', async () => {
    send.mockRejectedValueOnce(new Error('storage unavailable'));
    await expect(service.submit(42, photo)).rejects.toMatchObject({
      code: 'ATTENDANCE_PHOTO_UPLOAD_FAILED',
    });
    expect(records.save).not.toHaveBeenCalled();
  });

  it.each([false, true])(
    'handles a rejected foreign key (cleanup fails: %s)',
    async (cleanupFails) => {
      records.save.mockRejectedValue(
        new QueryFailedError(
          'INSERT',
          [],
          Object.assign(new Error(), { code: 'ER_NO_REFERENCED_ROW_2' }),
        ),
      );
      if (cleanupFails)
        send
          .mockResolvedValueOnce({ $metadata: {} })
          .mockRejectedValueOnce(new Error('cleanup failed'));
      await expect(service.submit(42, photo)).rejects.toMatchObject({
        code: 'EMPLOYEE_NOT_FOUND',
      });
      const [upload, cleanup] = send.mock.calls.map(([command]) => command);
      expect(cleanup).toBeInstanceOf(DeleteObjectCommand);
      expect(cleanup.input.Key).toBe(upload.input.Key);
    },
  );

  it('retains the photo when the database write outcome is unknown', async () => {
    records.save.mockRejectedValue(new Error('connection lost'));
    await expect(service.submit(42, photo)).rejects.toMatchObject({
      code: 'ATTENDANCE_SAVE_FAILED',
    });
    expect(send).toHaveBeenCalledTimes(1);
    expect(send.mock.calls[0][0]).toBeInstanceOf(PutObjectCommand);
  });

  it('requests newest records first and selects only fields needed by HR', async () => {
    records.find.mockResolvedValue([]);
    await expect(service.findAllForHr()).resolves.toEqual([]);
    expect(records.find).toHaveBeenCalledWith({
      relations: { employee: true },
      select: {
        id: true,
        submittedAt: true,
        employee: { id: true, fullName: true },
      },
      order: { submittedAt: 'DESC', id: 'DESC' },
    });
  });

  it('reads the photo using the key linked to the attendance ID', async () => {
    records.findOne.mockResolvedValue({
      photoKey: 'employees/42/test',
    } as Attendance);
    await service.getPhotoForHr(9);
    expect(records.findOne).toHaveBeenCalledWith({
      where: { id: 9 },
      select: { photoKey: true },
    });
    expect(send.mock.calls[0][0]).toBeInstanceOf(GetObjectCommand);
    expect(send.mock.calls[0][0].input.Key).toBe('employees/42/test');
  });

  it('uses timestamp and ID together to page through tied check-ins', async () => {
    const row = Object.assign(new Attendance(), { id: 8, submittedAt });
    const olderRow = Object.assign(new Attendance(), { id: 7, submittedAt });
    records.find.mockResolvedValue([row, olderRow]);

    await expect(
      service.findPageForHr(1, `${submittedAt.toISOString()}|9`),
    ).resolves.toEqual({
      items: [row],
      nextCursor: `${submittedAt.toISOString()}|8`,
    });
    expect(records.find).toHaveBeenCalledWith(
      expect.objectContaining({
        take: 2,
        where: [
          { submittedAt: LessThan(submittedAt) },
          { submittedAt, id: LessThan(9) },
        ],
      }),
    );
  });

  it('returns a not-found error before contacting MinIO when the row is missing', async () => {
    records.findOne.mockResolvedValue(null);
    await expect(service.getPhotoForHr(9)).rejects.toMatchObject({
      code: 'ATTENDANCE_NOT_FOUND',
    });
    expect(send).not.toHaveBeenCalled();
  });
});
