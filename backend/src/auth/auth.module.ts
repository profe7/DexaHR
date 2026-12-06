import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Employee } from '../employees/employee.entity';
import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { BearerTokenGuard } from './bearer-token.guard';
import { HrGuard } from './hr.guard';

@Module({
  imports: [
    TypeOrmModule.forFeature([Employee]),
    JwtModule.register({
      secret: process.env.JWT_SECRET,
      signOptions: { expiresIn: '1h' },
    }),
  ],
  providers: [AuthService, BearerTokenGuard, HrGuard],
  exports: [BearerTokenGuard, HrGuard, JwtModule],
  controllers: [AuthController],
})
export class AuthModule {}
