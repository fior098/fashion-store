import { Injectable, Logger, InternalServerErrorException, Inject } from '@nestjs/common';
import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { ConfigService } from '@nestjs/config';
import * as path from 'path';
import * as crypto from 'crypto';

@Injectable()
export class StorageService {
  private readonly logger = new Logger(StorageService.name);
  private bucket: string;

  constructor(
    @Inject('S3_CLIENT') private readonly s3: S3Client,
    private configService: ConfigService,
  ) {
    this.bucket = this.configService.get<string>('S3_BUCKET');
    this.logger.log(`Storage init: bucket=${this.bucket}`);
  }

  async uploadFile(file: Express.Multer.File): Promise<string> {
    const ext = path.extname(file.originalname);
    const key = `products/${crypto.randomUUID()}${ext}`;

    this.logger.log(
      `Uploading: name=${file.originalname}, size=${file.size}, bucket=${this.bucket}, key=${key}`,
    );

    try {
      await this.s3.send(
        new PutObjectCommand({
          Bucket: this.bucket,
          Key: key,
          Body: file.buffer,
          ContentType: file.mimetype,
        }),
      );

      this.logger.log(`Upload success: key=${key}`);
      return key;
    } catch (err: any) {
      this.logger.error(`S3 upload failed: ${err.message}`, err.stack);
      throw new InternalServerErrorException('Failed to upload file');
    }
  }

  async getSignedUrl(key: string, expiresIn = 3600): Promise<string> {
    const command = new GetObjectCommand({
      Bucket: this.bucket,
      Key: key,
    });

    const url = await getSignedUrl(this.s3, command, { expiresIn });
    return url;
  }
}