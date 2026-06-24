import { Module } from '@nestjs/common';

import { UsersModule } from 'src/users/users.module';
import { EmailModule } from 'src/email/email.module';
import { AuthController } from './auth.controller';

@Module({
  imports: [UsersModule, EmailModule],

  controllers: [AuthController],
})
export class AuthModule {}
