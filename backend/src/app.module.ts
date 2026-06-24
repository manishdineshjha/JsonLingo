import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { BullModule } from '@nestjs/bullmq';
import { AppController } from './app.controller';
import { DatabaseModule } from './database/database.module';
import { RedisModule } from './redis/redis.module';
import { AuthModule } from './auth/auth.module';
import { TranslatorModule } from './translator/translator.module';
import { BillingModule } from './billing/billing.module';
import { EmailModule } from './email/email.module';
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    DatabaseModule,
BillingModule,
    RedisModule,
EmailModule,
    BullModule.forRootAsync({
      useFactory: () => ({
        connection: {
          host: new URL(process.env.REDIS_URL!).hostname,
          port: Number(new URL(process.env.REDIS_URL!).port || 6379),
          username: 'default',
          password: new URL(process.env.REDIS_URL!).password,
          tls: {},
          maxRetriesPerRequest: null,
        },
      }),
    }),

    AuthModule,

    TranslatorModule,

    AuthModule
  ],
  controllers: [AppController],
})
export class AppModule {}
