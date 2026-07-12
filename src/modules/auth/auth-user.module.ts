import { Module } from '@nestjs/common';
import { AuthModule as BetterAuthModule } from '@thallesp/nestjs-better-auth';
import { auth } from '../../auth';
import { AuthUserService } from './services/auth-user.service';
import { AuthUserController } from './controllers/auth-user.controller';

@Module({
  imports: [BetterAuthModule.forRoot({ auth })],
  controllers: [AuthUserController],
  providers: [AuthUserService],
})
export class AuthUserModule {}
