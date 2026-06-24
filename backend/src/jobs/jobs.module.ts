import { Module } from '@nestjs/common';

import {
  MongooseModule,
} from '@nestjs/mongoose';

import {
  JobEntity,
  JobSchema,
} from './schemas/job.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: JobEntity.name,
        schema: JobSchema,
      },
    ]),
  ],

  exports: [MongooseModule],
})
export class JobsModule {}