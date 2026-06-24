import { IsString, Length } from 'class-validator';

export class FingerprintDto {
  @IsString()
  @Length(64, 64)
  fingerprint: string;
}