import {
  Body,
  Controller,
  Post,
} from '@nestjs/common';

import { BillingService } from './billing.service';

@Controller('billing')
export class BillingController {
  constructor(
    private readonly billingService: BillingService,
  ) {}

  @Post('mock-upgrade')
  async mockUpgrade(
    @Body()
    body: {
      fingerprint: string;
      email?: string;
    },
  ) {
    const user =
      await this.billingService.upgradeUser(
        body.fingerprint,
        body.email,
      );

    return {
      success: true,
      tier: user.tier,
      remainingRuns:
        user.remainingRuns,
    };
  }
}