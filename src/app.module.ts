import { Module } from '@nestjs/common';
import { LoggerModule } from 'nestjs-pino';
import { PrismaModule } from './modules/prisma/prisma.module';
import { AuthUserModule } from './modules/auth/auth-user.module';
import { isProductionEnv } from './common/helpers';

@Module({
  imports: [
    LoggerModule.forRoot({
      pinoHttp: {
        level: isProductionEnv() ? 'info' : 'debug',
        transport: isProductionEnv()
          ? undefined
          : {
              target: 'pino-pretty',
              options: {
                colorize: true,
                singleLine: true,
                translateTime: 'HH:MM:ss',
                ignore: 'pid,hostname',
              },
            },
      },
    }),
    PrismaModule,
    AuthUserModule,
  ],
})
export class AppModule {}
