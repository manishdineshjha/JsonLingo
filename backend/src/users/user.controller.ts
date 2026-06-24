import {
  Controller,
  Get,
  Param,
} from '@nestjs/common';

import {
  InjectModel,
} from '@nestjs/mongoose';

import { Model } from 'mongoose';

import {
  User,
  UserDocument,
} from './schemas/user.schema';

@Controller('users')
export class UserController {
  constructor(
    @InjectModel(User.name)
    private readonly userModel:
      Model<UserDocument>,
  ) {}

  @Get(':fingerprint')
  async getUser(
    @Param('fingerprint')
    fingerprint: string,
  ) {
    let user =
      await this.userModel.findOne({
        fingerprints:
          fingerprint,
      });

    if (!user) {
      user =
        await this.userModel.create({
          fingerprints: [
            fingerprint,
          ],
        });
    }

    return {
      tier:
        user.tier,

      remainingRuns:
        user.remainingRuns,

      email:
        user.email,

      emailVerified:
        user.emailVerified,
    };
  }
}