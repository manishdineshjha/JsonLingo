import { Global, Module } from '@nestjs/common';
import Redis from 'ioredis';

@Global()
@Module({
  providers: [
    {
      provide: 'REDIS',

      useFactory: () => {
        
        return new Redis(
          process.env.REDIS_URL!,
          {
            maxRetriesPerRequest: null,
            tls: {},
          },
        );
      },
    },
  ],

  exports: ['REDIS'],
})
export class RedisModule {}