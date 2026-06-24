import {
  Processor,
  WorkerHost,
} from '@nestjs/bullmq';

import { Job } from 'bullmq';

import {
  Inject,
  Logger,
} from '@nestjs/common';

import {
  InjectModel,
} from '@nestjs/mongoose';

import { Model } from 'mongoose';

import {
  TRANSLATION_QUEUE,
} from '../common/constants/queue.constants';

import {
  JobEntity,
  JobDocument,
} from '../jobs/schemas/job.schema';

import { TranslationService } from './translation.service';

import { GeminiService } from '../gemini/gemini.service';

import { chunkArray } from './utils/chunk.util';

@Processor(TRANSLATION_QUEUE)
export class TranslationProcessor extends WorkerHost {
  private readonly logger =
    new Logger(
      TranslationProcessor.name,
    );

  constructor(
    @InjectModel(JobEntity.name)
    private readonly jobModel: Model<JobDocument>,

    @Inject('REDIS')
    private readonly redis: any,

    private readonly translationService: TranslationService,

    private readonly geminiService: GeminiService,
  ) {
    super();
  }

  private sleep(
    ms: number,
  ): Promise<void> {
    return new Promise(
      resolve =>
        setTimeout(resolve, ms),
    );
  }

async process(
  job: Job<any>,
): Promise<any> {
  try {
    this.logger.log(
      `Processing Job ${job.id}`,
    );

    await this.redis.hset(
      `job:${job.id}:meta`,
      {
        status: 'processing',
      },
    );

    const dbJob =
      await this.jobModel.findOne({
        queueJobId: String(job.id),
      });

    if (!dbJob) {
      throw new Error(
        `Job ${job.id} not found`,
      );
    }

    dbJob.status =
      'processing';

    await dbJob.save();

    const tier =
      job.data.tier ||
      'free';

    const chunkSize =
      tier === 'premium'
        ? 350
        : 300;

    const chunks =
      chunkArray(
        Object.entries(
          job.data.dictionary,
        ),
        chunkSize,
      );

    const totalTasks =
      chunks.length *
      job.data.languages.length;

    let processed = 0;

    let successfulLanguages = 0;

    let failedLanguages = 0;

    const languageResults: Record<
      string,
      any
    > = {};

    let quotaExceeded =
      false;

    for (const language of job.data
      .languages) {
      if (quotaExceeded) {
        languageResults[
          language
        ] = {
          error:
            'Skipped due to Gemini quota limit',
        };

        failedLanguages++;

        continue;
      }

      try {
        this.logger.log(
          `Translating ${language}`,
        );

        const translatedDictionary: Record<
          string,
          string
        > = {};

        for (const chunk of chunks) {
          const translatedChunk =
            await this.geminiService.translateChunk(
              language,
              chunk as [
                string,
                string,
              ][],
              tier,
            );

          Object.assign(
            translatedDictionary,
            translatedChunk,
          );

          processed++;

          const progress =
            Math.min(
              99,
              Math.round(
                (processed /
                  totalTasks) *
                  100,
              ),
            );

          await this.redis.hset(
            `job:${job.id}:meta`,
            {
              processed:
                String(
                  processed,
                ),

              total:
                String(
                  totalTasks,
                ),

              progress:
                String(
                  progress,
                ),

              status:
                'processing',
            },
          );

          this.logger.log(
            `Job ${job.id} -> ${progress}%`,
          );

          await this.sleep(
            tier ===
              'premium'
              ? 1000
              : 3000,
          );
        }

        languageResults[
          language
        ] =
          this.translationService.rebuildStructure(
            job.data.blueprint,
            translatedDictionary,
          );

        successfulLanguages++;
      } catch (
        error: any
      ) {
        this.logger.error(
          `${language} failed`,
        );

        this.logger.error(
          error?.message,
        );

        languageResults[
          language
        ] = {
          error:
            error?.message ||
            'Translation failed',
        };

        failedLanguages++;

        if (
          error?.message?.includes(
            'quota',
          ) ||
          error?.message?.includes(
            '429',
          ) ||
          error?.message?.includes(
            'rate limit',
          )
        ) {
          quotaExceeded =
            true;
        }
      }
    }

    if (
      successfulLanguages ===
      0
    ) {
      throw new Error(
        'All language translations failed',
      );
    }

    dbJob.result =
      languageResults;

    dbJob.progress =
      100;

    dbJob.status =
      failedLanguages > 0
        ? 'partial_completed'
        : 'completed';

    dbJob.error =
      failedLanguages > 0
        ? `${failedLanguages} language(s) failed`
        : null;

    await dbJob.save();

    await this.redis.hset(
      `job:${job.id}:meta`,
      {
        status:
          failedLanguages > 0
            ? 'partial_completed'
            : 'completed',

        progress:
          '100',

        processed:
          String(
            processed,
          ),

        total:
          String(
            totalTasks,
          ),
      },
    );

    this.logger.log(
      `Completed Job ${job.id}`,
    );

    return {
      success: true,

      successfulLanguages,

      failedLanguages,

      totalLanguages:
        job.data.languages
          .length,
    };
  } catch (error: any) {
    this.logger.error(
      error?.message,
    );

    const dbJob =
      await this.jobModel.findOne({
        queueJobId: String(job.id),
      });

    if (dbJob) {
      dbJob.status =
        'failed';

      dbJob.error =
        error?.message ||
        'Unknown error';

      await dbJob.save();
    }

    await this.redis.hset(
      `job:${job.id}:meta`,
      {
        status:
          'failed',
      },
    );

    throw error;
  }
}
}