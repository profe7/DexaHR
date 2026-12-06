import {
  BadGatewayException,
  Controller,
  FileTypeValidator,
  Get,
  HttpCode,
  MaxFileSizeValidator,
  ParseFilePipe,
  ParseIntPipe,
  Post,
  Req,
  StreamableFile,
  UploadedFile,
  UseGuards,
  UseInterceptors,
  Param,
  Query,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { BearerTokenGuard } from '../auth/bearer-token.guard';
import type { AuthenticatedRequest } from '../auth/bearer-token.guard';
import { HrGuard } from '../auth/hr.guard';
import { AttendanceService } from './attendance.service';
import { readPageLimit } from '../common/pagination';

const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

@Controller('attendance')
export class AttendanceController {
  constructor(private readonly attendance: AttendanceService) {}

  @Get()
  @UseGuards(BearerTokenGuard, HrGuard)
  findAllForHr() {
    return this.attendance.findAllForHr();
  }

  @Get('page')
  @UseGuards(BearerTokenGuard, HrGuard)
  findPageForHr(
    @Query('limit') limit: unknown,
    @Query('after') after: unknown,
  ) {
    return this.attendance.findPageForHr(readPageLimit(limit), after);
  }

  @Post()
  @HttpCode(201)
  @UseGuards(BearerTokenGuard)
  @UseInterceptors(
    FileInterceptor('photo', {
      limits: { fileSize: MAX_PHOTO_BYTES },
    }),
  )
  submit(
    @Req() request: AuthenticatedRequest,
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: MAX_PHOTO_BYTES }),
          new FileTypeValidator({ fileType: /^image\/(jpeg|png)$/ }),
        ],
      }),
    )
    photo: Express.Multer.File,
  ) {
    return this.attendance.submit(request.user.id, photo);
  }

  @Get(':id/photo')
  @UseGuards(BearerTokenGuard, HrGuard)
  async getPhotoForHr(@Param('id', ParseIntPipe) id: number) {
    const photo = await this.attendance.getPhotoForHr(id);

    if (!photo.Body) {
      throw new BadGatewayException('Attendance photo has no content');
    }

    const bytes = await photo.Body.transformToByteArray();
    const image = Buffer.from(bytes);
    const pngSignature = Buffer.from('89504e470d0a1a0a', 'hex');
    const jpegSignature = Buffer.from('ffd8ff', 'hex');

    let contentType: string;

    if (image.subarray(0, 8).equals(pngSignature)) {
      contentType = 'image/png';
    } else if (image.subarray(0, 3).equals(jpegSignature)) {
      contentType = 'image/jpeg';
    } else {
      throw new BadGatewayException('Stored photo format is unrecognized');
    }

    return new StreamableFile(bytes, {
      type: contentType,
      disposition: 'inline',
    });
  }
}
