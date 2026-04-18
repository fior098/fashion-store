import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap, map } from 'rxjs/operators';
import { GqlContextType } from '@nestjs/graphql';
import { Request, Response } from 'express';

@Injectable()
export class TimingInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const start = Date.now();

    if (context.getType<GqlContextType>() === 'graphql') {
      return next.handle().pipe(
        tap(() => {
          const elapsed = Date.now() - start;
          console.log(`GraphQL elapsed: ${elapsed}ms`);
        }),
        map((data) => {
          const elapsed = Date.now() - start;
          const res = context.getArgByIndex(2)?.req?.res as Response;
          if (res) {
            res.setHeader('X-Elapsed-Time', `${elapsed}ms`);
          }
          return data;
        }),
      );
    }

    const ctx = context.switchToHttp();
    const request = ctx.getRequest<Request>();
    const response = ctx.getResponse<Response>();

    return next.handle().pipe(
      map((data) => {
        const elapsed = Date.now() - start;
        console.log(`HTTP ${request.method} ${request.url} elapsed: ${elapsed}ms`);

        if (request.url.startsWith('/api/') || request.url.startsWith('/graphql')) {
          response.setHeader('X-Elapsed-Time', `${elapsed}ms`);
          return data;
        }

        if (data && typeof data === 'object') {
          return { ...data, serverElapsedMs: elapsed };
        }
        return data;
      }),
    );
  }
}