import {
  IsArray,
  IsObject,
  IsString,
} from 'class-validator';

export class UploadDto {
  @IsString()
  fingerprint: string;

  @IsArray()
  targetLanguages: string[];

  @IsObject()
  json: Record<string, any>;
}