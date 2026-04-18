import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Request, Response } from 'express';
import * as crypto from 'crypto';

@Injectable()
export class EtagInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const ctx = context.switchToHttp();
    const request = ctx.getRequest<Request>();
    const response = ctx.getResponse<Response>();

    if (!request.url.startsWith('/api/')) {
      return next.handle();
    }

    return next.handle().pipe(
      map((data) => {
        const body = JSON.stringify(data);
        const etag = `"${crypto.createHash('md5').update(body).digest('hex')}"`;

        response.setHeader('ETag', etag);
        response.setHeader('Cache-Control', 'public, max-age=3600, must-revalidate');

        const clientEtag = request.headers['if-none-match'];
        if (clientEtag === etag) {
          response.status(304).end();
          return null;
        }

        return data;
      }),
    );
  }
}