import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { TranslationController } from './translation.controller';
import { TranslationService } from './translation.service';
import { UsersModule } from 'src/users/users.module';
import { JobsModule } from 'src/jobs/jobs.module';
import { TranslationProcessor } from './translation.processor';
import { TRANSLATION_QUEUE } from '../common/constants/queue.constants';
import { GeminiModule } from 'src/gemini/gemini.module';

@Module({
  imports: [
    UsersModule,
    JobsModule,
    GeminiModule,
    BullModule.registerQueue({
      name: TRANSLATION_QUEUE,
    }),
  ],

  providers: [TranslationService,TranslationProcessor],

  exports: [TranslationService],

  controllers: [TranslationController],
})
export class TranslatorModule {}
