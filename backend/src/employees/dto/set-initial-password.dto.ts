import { IsString, Length, Matches } from 'class-validator';

export class SetInitialPasswordDto {
  @IsString()
  @Length(15, 128)
  @Matches(/\S/, { message: 'Password must contain a non-space character' })
  password!: string;
}
