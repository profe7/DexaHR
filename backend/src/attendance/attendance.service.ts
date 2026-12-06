import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  DeleteObjectCommand,
  PutObjectCommand,
  GetObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { randomUUID } from 'node:crypto';
import { LessThan, QueryFailedError, Repository } from 'typeorm';
import type { FindManyOptions } from 'typeorm';
import { Attendance } from './attendance.entity';
import { AppError } from '../common/errors/app-error';
import { makePage, readCursorId } from '../common/pagination';

function readAttendanceCursor(value: unknown) {
  if (typeof value !== 'string') {
    throw new AppError('INVALID_PAGE_CURSOR');
  }

  const [timestamp, cursorId, extra] = value.split('|');
  const submittedAt = new Date(timestamp);
  if (
    extra !== undefined ||
    timestamp.length !== 24 ||
    Number.isNaN(submittedAt.getTime()) ||
    submittedAt.toISOString() !== timestamp
  ) {
    throw new AppError('INVALID_PAGE_CURSOR');
  }
  return { submittedAt, id: readCursorId(cursorId) };
}

@Injectable()
export class AttendanceService {
  private readonly logger = new Logger(AttendanceService.name);
  private readonly bucket = process.env.S3_BUCKET!;

  private readonly storage = new S3Client({
    endpoint: process.env.S3_ENDPOINT,
    region: process.env.AWS_REGION,
    forcePathStyle: true,
  });

  constructor(
    @InjectRepository(Attendance)
    private readonly records: Repository<Attendance>,
  ) {}

  async submit(employeeId: number, photo: Express.Multer.File) {
    const photoKey = `employees/${employeeId}/${randomUUID()}`;

    try {
      await this.storage.send(
        new PutObjectCommand({
          Bucket: this.bucket,
          Key: photoKey,
          Body: photo.buffer,
          ContentType: 'application/octet-stream',
        }),
      );
    } catch (error) {
      this.logger.error(
        `Photo upload failed for ${photoKey}`,
        error instanceof Error ? error.stack : undefined,
      );
      throw new AppError('ATTENDANCE_PHOTO_UPLOAD_FAILED');
    }

    const attendance = this.records.create({
      employee: { id: employeeId },
      photoKey,
    });

    try {
      const saved = await this.records.save(attendance);
      return { id: saved.id, employeeId, submittedAt: saved.submittedAt };
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        'code' in error.driverError &&
        error.driverError.code === 'ER_NO_REFERENCED_ROW_2'
      ) {
        try {
          await this.storage.send(
            new DeleteObjectCommand({ Bucket: this.bucket, Key: photoKey }),
          );
        } catch (cleanupError) {
          this.logger.error(
            `Photo cleanup failed for ${photoKey}`,
            cleanupError instanceof Error ? cleanupError.stack : undefined,
          );
        }
        throw new AppError('EMPLOYEE_NOT_FOUND');
      }

      this.logger.error(
        `Check the attendance row and photo for ${photoKey}`,
        error instanceof Error ? error.stack : undefined,
      );
      throw new AppError('ATTENDANCE_SAVE_FAILED');
    }
  }

  findAllForHr() {
    return this.findForHr();
  }

  async findPageForHr(limit: number, after: unknown) {
    const cursor =
      after === undefined ? undefined : readAttendanceCursor(after);
    const rows = await this.findForHr({
      take: limit + 1,
      where: cursor && [
        { submittedAt: LessThan(cursor.submittedAt) },
        { submittedAt: cursor.submittedAt, id: LessThan(cursor.id) },
      ],
    });
    return makePage(
      rows,
      limit,
      (row) => `${row.submittedAt.toISOString()}|${row.id}`,
    );
  }

  private findForHr(
    page: Pick<FindManyOptions<Attendance>, 'take' | 'where'> = {},
  ) {
    return this.records.find({
      relations: { employee: true },
      select: {
        id: true,
        submittedAt: true,
        employee: { id: true, fullName: true },
      },
      order: { submittedAt: 'DESC', id: 'DESC' },
      ...page,
    });
  }

  async getPhotoForHr(id: number) {
    const attendance = await this.records.findOne({
      where: { id },
      select: { photoKey: true },
    });

    if (!attendance) {
      throw new AppError('ATTENDANCE_NOT_FOUND');
    }

    return this.storage.send(
      new GetObjectCommand({
        Bucket: this.bucket,
        Key: attendance.photoKey,
      }),
    );
  }
}
