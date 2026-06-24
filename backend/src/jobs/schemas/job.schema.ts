import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

import { HydratedDocument } from 'mongoose';

export type JobDocument = HydratedDocument<JobEntity>;

@Schema({
  timestamps: true,
})
export class JobEntity {
  @Prop()
  userId: string;

  @Prop()
  queueJobId: string;

  @Prop({
    enum: ['queued', 'processing', 'completed', 'failed'],
    default: 'queued',
  })
  status: string;

  @Prop({
    default: 0,
  })
  progress: number;

  @Prop({
    type: Object,
  })
  result: any;

  @Prop({
    type: Object,
  })
  blueprint: any;

  @Prop({
    type: Object,
  })
  dictionary: any;

  @Prop({
    type: [String],
  })
  languages: string[];

  @Prop({
    default: null,
  })
  error?: string;
}

export const JobSchema = SchemaFactory.createForClass(JobEntity);
