import {
  Body,
  Controller,
  Get,
  Inject,
  Param,
  Post,
  Query,
} from '@nestjs/common';

import { InjectModel } from '@nestjs/mongoose';
import { EmailService } from '../email/email.service';
import { Model } from 'mongoose';

import * as crypto from 'crypto';

import { User, UserDocument } from '../users/schemas/user.schema';

@Controller('auth')
export class AuthController {
  constructor(
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,

    @Inject('REDIS')
    private readonly redis: any,
     private readonly emailService: EmailService,
  ) {}

  @Post('link-email')
  async linkEmail(
    @Body()
    body: {
      fingerprints: string[];
      email: string;
    },
  ) {
    const fingerprint = body.fingerprints?.[0];

    if (!fingerprint) {
      return {
        success: false,
        message: 'Fingerprint missing',
      };
    }

    let user = await this.userModel.findOne({
      fingerprints: {
        $in: [fingerprint],
      },
    });

    if (!user) {
      return {
        success: false,
        message: 'User not found',
      };
    }

    user.email = body.email;

    await user.save();

    return {
      success: true,
    };
  }

 @Post('request-link')
async requestLink(
  @Body()
  body: {
    email: string;
  },
) {
  const user =
    await this.userModel.findOne({
      email: body.email,
    });

  if (!user) {
    return {
      success: false,
      message:
        'No account found with this email address.',
    };
  }

  const token =
    crypto
      .randomBytes(32)
      .toString('hex');

  const redisKey =
    `magic-token:${token}`;

  await this.redis.set(
    redisKey,
    body.email,
  );

  await this.redis.expire(
    redisKey,
    900,
  );

  await this.emailService.sendMagicLink(
    body.email,
    token,
  );

  return {
    success: true,
    message:
      'Recovery email sent successfully.',
  };
}

  @Get('verify')
  async verify(
    @Query('token')
    token: string,

    @Query('fingerprint')
    fingerprint?: string,
  ) {
    if (!token) {
      return {
        success: false,
        message: 'Token required',
      };
    }

    const key = `magic-token:${token}`;

    const email = await this.redis.get(key);

    if (!email) {
      return {
        success: false,
        message: 'Invalid or expired token',
      };
    }

    await this.redis.del(key);

    const user = await this.userModel.findOne({
      email,
    });

    if (!user) {
      return {
        success: false,
        message: 'User not found',
      };
    }

    const update: any = {
      emailVerified: true,
    };

    await this.userModel.updateOne(
      {
        _id: user._id,
      },
      {
        $set: update,

        ...(fingerprint && {
          $addToSet: {
            fingerprints: fingerprint,
          },
        }),
      },
    );

    return {
      success: true,
      email,
      message: 'Email verified successfully',
    };
  }

  @Get('user/:fingerprint')
  async getUser(
    @Param('fingerprint')
    fingerprint: string,
  ) {
    const user = await this.userModel.findOne({
      fingerprints: fingerprint,
    });

    if (!user) {
      return {
        success: false,
        message: 'User not found',
      };
    }

    return {
      success: true,

      user: {
        id: user._id,

        email: user.email,

        emailVerified: user.emailVerified,

        tier: user.tier,

        remainingRuns: user.remainingRuns,

        fingerprints: user.fingerprints,
      },
    };
  }

  @Post('dev-upgrade')
  async devUpgrade(
    @Body()
    body: {
      email: string;
    },
  ) {
    const user = await this.userModel.findOne({
      email: body.email,
    });

    if (!user) {
      return {
        success: false,
        message: 'User not found',
      };
    }

    user.tier = 'premium';

    user.remainingRuns = 50;

    user.maxRuns = 50;

    await user.save();

    return {
      success: true,
      tier: user.tier,
      remainingRuns: user.remainingRuns,
    };
  }

  @Post('premium-interest')
  async premiumInterest(
    @Body()
    body: {
      email: string;
    },
  ) {
    await this.emailService.sendPremiumInterest(
      body.email,
    );

    return {
      success: true,
    };
  }
}
