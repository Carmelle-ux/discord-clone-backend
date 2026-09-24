import { Module } from '@nestjs/common';
import { LoggerModule } from 'nestjs-pino';
import { PrismaModule } from './modules/prisma/prisma.module';
import { AuthUserModule } from './modules/auth/auth-user.module';

@Module({
  imports: [
    LoggerModule.forRoot({
      pinoHttp: {
        level: process.env.NODE_ENV !== 'production' ? 'debug' : 'info',
        transport: {
          targets: [
            {
              target: 'pino-pretty',
              options: { colorize: true, singleLine: true },
              level: process.env.NODE_ENV !== 'production' ? 'debug' : 'info',
            },
            {
              target: 'pino-roll',
              options: {
                file: './storage/logs/app.log',
                frequency: 'daily',
                mkdir: true,
              },
              level: 'info',
            },
          ],
        },
      },
    }),
    PrismaModule,
    AuthUserModule,
  ],
})
export class AppModule {}
