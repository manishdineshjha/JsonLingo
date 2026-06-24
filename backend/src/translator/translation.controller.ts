import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  ForbiddenException,
  Inject,
} from '@nestjs/common';
import { FREE_TIER, PREMIUM_TIER } from 'src/common/constants/tier.constants';
import { InjectQueue } from '@nestjs/bullmq';

import { Queue } from 'bullmq';

import { InjectModel } from '@nestjs/mongoose';

import { Model } from 'mongoose';
import { Response } from 'express';
import { Res } from '@nestjs/common';
import { User, UserDocument } from '../users/schemas/user.schema';

import { JobEntity, JobDocument } from '../jobs/schemas/job.schema';

import {
  TRANSLATION_QUEUE,
  TRANSLATION_JOB,
} from '../common/constants/queue.constants';
import { TranslationService } from './translation.service';
import { chunkArray } from './utils/chunk.util';
import * as fflate from 'fflate';

@Controller('translator')
export class TranslationController {
  constructor(
    private readonly translationService: TranslationService,
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,

    @InjectModel(JobEntity.name)
    private readonly jobModel: Model<JobDocument>,

    @InjectQueue(TRANSLATION_QUEUE)
    private readonly queue: Queue,

    @Inject('REDIS')
    private readonly redis: any,
  ) {}

  @Post('extract')
  extract(
    @Body()
    body: Record<string, any>,
  ) {
    return this.translationService.extractStrings(body);
  }

  @Post('rebuild')
  rebuild(
    @Body()
    body: {
      blueprint: any;
      dictionary: Record<string, string>;
    },
  ) {
    return this.translationService.rebuildStructure(
      body.blueprint,
      body.dictionary,
    );
  }

  @Post('submit')
  async submit(
    @Body()
    body: {
      fingerprints: string[];
      languages: string[];
      json: any;
    },
  ) {
    let user = await this.userModel.findOne({
      fingerprint: body.fingerprints,
    });

    if (!user) {
      user = await this.userModel.create({
        fingerprints: body.fingerprints,
      });
    }
    const limits = user.tier === 'premium' ? PREMIUM_TIER : FREE_TIER;

    if (body.languages?.length > limits.maxLanguages) {
      throw new ForbiddenException(
        user.tier === 'premium'
          ? 'Maximum 3 languages allowed'
          : 'Free plan allows only 1 language',
      );
    }

    const payloadSize = Buffer.byteLength(JSON.stringify(body.json), 'utf8');

    if (payloadSize > limits.maxFileSize) {
      throw new ForbiddenException(
        `File exceeds ${limits.maxFileSize / 1024} KB limit`,
      );
    }
    if (user.remainingRuns <= 0) {
      throw new ForbiddenException({
        code: 'NO_CREDITS',
        message: 'No translation credits remaining',
      });
    }

    const extraction = this.translationService.extractStrings(body.json);
    if (extraction.stringCount > limits.maxStrings) {
      throw new ForbiddenException(
        `Maximum ${limits.maxStrings} strings allowed`,
      );
    }
    const hashes = Object.entries(extraction.dictionary);

    const chunks = chunkArray(hashes, 15);

    const totalTasks = chunks.length * body.languages.length;

    const queueJob = await this.queue.add(TRANSLATION_JOB, {
      userId: user._id.toString(),

      blueprint: extraction.blueprint,

      dictionary: extraction.dictionary,

      languages: body.languages,
    });

    await this.redis.hset(`job:${queueJob.id}:meta`, {
      total: totalTasks,
      processed: 0,
      status: 'queued',
    });

    await this.jobModel.create({
      userId: user._id.toString(),

      queueJobId: String(queueJob.id),

      blueprint: extraction.blueprint,

      dictionary: extraction.dictionary,

      languages: body.languages,

      status: 'queued',
    });

    user.remainingRuns--;

    await user.save();

    return {
      queueId: queueJob.id,

      remainingRuns: user.remainingRuns,

      totalTasks,
    };
  }

  @Get('status/:id')
  async status(
    @Param('id')
    id: string,
  ) {
    return this.redis.hgetall(`job:${id}:meta`);
  }

  @Get('result/:id')
  async result(
    @Param('id')
    id: string,
  ) {
    const job = await this.jobModel.findOne({
      queueJobId: id,
    });

    if (!job) {
      return {
        found: false,
        message: 'Job not found',
      };
    }

    return {
      found: true,
      status: job.status,
      result: job.result,
    };
  }

  @Get('usage/:fingerprint')
  async usage(
    @Param('fingerprint')
    fingerprint: string,
  ) {
    const user = await this.userModel.findOne({
      fingerprint,
    });

    if (!user) {
      return {
        tier: 'free',
        remainingRuns: 3,
        maxFileSize: 51200,
        maxStrings: 50,
      };
    }

    const limits = user.tier === 'premium' ? PREMIUM_TIER : FREE_TIER;

    return {
      tier: user.tier,
      remainingRuns: user.remainingRuns,
      maxFileSize: limits.maxFileSize,
      maxStrings: limits.maxStrings,
    };
  }

  @Post('dev-upgrade/:fingerprint')
  async devUpgrade(
    @Param('fingerprint')
    fingerprint: string,
  ) {
    const user = await this.userModel.findOne({
      fingerprint,
    });

    if (!user) {
      throw new ForbiddenException('User not found');
    }

    user.tier = 'premium';
    user.remainingRuns = 50;

    await user.save();

    return {
      success: true,
      tier: user.tier,
      remainingRuns: user.remainingRuns,
    };
  }

  @Get('download/:jobId/:language')
  async downloadLanguage(
    @Param('jobId')
    jobId: string,

    @Param('language')
    language: string,

    @Res()
    res: Response,
  ) {
    const job = await this.jobModel.findOne({
      queueJobId: jobId,
    });

    if (!job) {
      return res.status(404).json({
        message: 'Job not found',
      });
    }

    const data = job.result?.[language];

    if (!data) {
      return res.status(404).json({
        message: 'Language not found',
      });
    }

    res.setHeader('Content-Type', 'application/json');

    res.setHeader(
      'Content-Disposition',
      `attachment; filename=${language.toLowerCase()}_${jobId}.json`,
    );

    return res.send(JSON.stringify(data, null, 2));
  }

  @Get('download-all/:jobId')
  async downloadAll(@Param('jobId') jobId: string, @Res() res: Response) {
    const job = await this.jobModel.findOne({
      queueJobId: jobId,
    });

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    // 1. Build the zip file collection profile object structure
    const zipFiles: Record<string, Uint8Array> = {};

    for (const [language, json] of Object.entries(job.result || {})) {
      const jsonString = JSON.stringify(json, null, 2);
      // Convert file strings to Uint8Array for fflate consumption
      zipFiles[`${language.toLowerCase()}.json`] = fflate.strToU8(jsonString);
    }

    // 2. Compress synchronously (highly optimized, perfect for JSON files)
    const zippedBuffer = fflate.zipSync(zipFiles, { level: 9 });

    // 3. Dispatch stream binary directly to the express context response
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=translations-${jobId}.zip`,
    );

    return res.end(Buffer.from(zippedBuffer));
  }
}
