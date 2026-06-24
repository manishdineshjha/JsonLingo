// email/email.service.ts

import { Injectable } from '@nestjs/common';
import { Resend } from 'resend';

@Injectable()
export class EmailService {
  private resend = new Resend(
    process.env.RESEND_API_KEY,
  );

  async sendMagicLink(
    email: string,
    token: string,
  ) {
    const link =
      `${process.env.APP_URL}/recover?token=${token}`;

    await this.resend.emails.send({
      from:
        'AI JSON Translator <onboarding@resend.dev>',
      to: email,
      subject:
        'Restore your AI JSON Translator account',
      html: `
        <h2>Restore Account</h2>

        <p>
          Click below to restore your account.
        </p>

        <a href="${link}">
          Restore Account
        </a>
      `,
    });
  }

  async sendPremiumInterest(
    email: string,
  ) {
    await this.resend.emails.send({
      from:
        'AI JSON Translator <onboarding@resend.dev>',
      to:
        'manishjha09876@gmail.com',

      subject:
        'New Premium Interest',

      html: `
        <h2>New Lead</h2>

        <p>
          User Email:
          <strong>${email}</strong>
        </p>

        <p>
          Interested in Premium Plan.
        </p>
      `,
    });

    await this.resend.emails.send({
      from:
        'JsonLingo <onboarding@resend.dev>',
      to: email,

      subject:
        'Thanks for your interest',

      html: `
        <h2>Thanks for your interest!</h2>

        <p>
          We received your request for
          Premium access.
        </p>

        <p>
          We'll reach out shortly with
          pricing and activation details.
        </p>

        <p>
          JsonLingo Team
        </p>
      `,
    });
  }
}