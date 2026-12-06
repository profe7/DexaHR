import { IsEmail, IsString, Length, Matches, MaxLength } from 'class-validator';
import { StringLiteral } from 'typescript';

export class CreateEmployeeDto {
  @IsString()
  @Length(1, 120)
  @Matches(/\S/, { message: 'fullName must contain a non-space character' })
  fullName!: string;

  @IsEmail()
  @MaxLength(254)
  email!: string;
}
