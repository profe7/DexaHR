import { BadGatewayException } from '@nestjs/common';
import { AttendanceController } from './attendance.controller';
import type { AttendanceService } from './attendance.service';

describe('AttendanceController photo preview', () => {
  const service = { getPhotoForHr: jest.fn() };
  const controller = new AttendanceController(
    service as unknown as AttendanceService,
  );

  it.each([
    ['89504e470d0a1a0a00', 'image/png'],
    ['ffd8ff00', 'image/jpeg'],
  ])(
    'returns the original bytes for %s with content type %s',
    async (hex, type) => {
      const bytes = Buffer.from(hex, 'hex');
      service.getPhotoForHr.mockResolvedValue({
        Body: { transformToByteArray: async () => bytes },
      });

      const file = await controller.getPhotoForHr(9);
      expect(file.getHeaders()).toMatchObject({ type, disposition: 'inline' });
      const chunks: Buffer[] = [];
      for await (const chunk of file.getStream())
        chunks.push(Buffer.from(chunk));
      expect(Buffer.concat(chunks)).toEqual(bytes);
    },
  );

  it.each([
    undefined,
    { transformToByteArray: async () => Buffer.from('invalid') },
  ])('rejects a missing or unsupported photo body (%j)', async (Body) => {
    service.getPhotoForHr.mockResolvedValue({ Body });
    await expect(controller.getPhotoForHr(9)).rejects.toBeInstanceOf(
      BadGatewayException,
    );
  });
});
