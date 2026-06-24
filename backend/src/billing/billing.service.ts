import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import {
  User,
  UserDocument,
} from '../users/schemas/user.schema';

@Injectable()
export class BillingService {
  constructor(
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,
  ) {}

  async upgradeUser(
    fingerprint: string,
    email?: string,
  ) {
    const user =
      await this.userModel.findOne({
        fingerprints: fingerprint,
      });

    if (!user) {
      throw new Error(
        'User not found',
      );
    }

    user.tier = 'premium';
    user.remainingRuns = 100;
    user.maxRuns = 100;

    if (email) {
      user.email = email;
      user.emailVerified = true;
    }

    await user.save();

    return user;
  }
}