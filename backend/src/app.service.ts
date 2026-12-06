import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello() {
    return {
      application: 'DexaHR',
      status: 'ok',
    };
  }
}
