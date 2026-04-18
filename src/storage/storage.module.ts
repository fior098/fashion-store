import { Module } from '@nestjs/common';
import { StorageService } from './storage.service';
import { S3Client } from '@aws-sdk/client-s3';
import { ConfigModule, ConfigService } from '@nestjs/config';

@Module({
  imports: [ConfigModule],
  providers: [
    {
      provide: 'S3_CLIENT',
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const accessKeyId = config.get<string>('S3_ACCESS_KEY');
        const secretAccessKey = config.get<string>('S3_SECRET_KEY');
        const endpoint = config.get<string>('S3_ENDPOINT');
        const region = config.get<string>('S3_REGION');

        console.log('S3 CONFIG DEBUG');
        console.log('accessKeyId:', accessKeyId ?? 'UNDEFINED!');
        console.log('secretAccessKey:', secretAccessKey ? 'SET' : 'UNDEFINED!');
        console.log('endpoint:', endpoint ?? 'UNDEFINED!');
        console.log('region:', region ?? 'UNDEFINED!');
        console.log('-');

        return new S3Client({
          region,
          endpoint,
          credentials: {
            accessKeyId,
            secretAccessKey,
          },
          forcePathStyle: true,
        });
      },
    },
    StorageService,
  ],
  exports: [StorageService],
})
export class StorageModule {}